import calendar
import secrets
import uuid
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import hash_password
from app.models.bill import Bill
from app.models.mpesa_payment import MpesaPayment
from app.models.payment import Payment
from app.models.property import Property
from app.models.registration import TemporaryRegistration
from app.models.rent_package import RentPackage
from app.models.tenant import Tenant
from app.models.unit import Unit
from app.models.user import User
from app.schemas.registration import (
    ApplyRequest,
    ApplyResponse,
    ConfirmRequest,
    ConfirmResponse,
    PropertyVacantResponse,
    VacantUnitResponse,
)
from app.services.mpesa import stk_push
from app.services.payment import _generate_payment_number, generate_receipt_number
from app.services.reconciliation import reconcile_mpesa_payment
from app.services.voucher import redeem_voucher

router = APIRouter()


@router.get("/register/properties/{property_id}/units", response_model=PropertyVacantResponse)
def list_vacant_units(
    property_id: str,
    db: Session = Depends(get_db),
):
    prop = db.query(Property).filter(Property.id == property_id).first()
    if not prop:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Property not found")

    units = (
        db.query(Unit)
        .filter(Unit.property_id == property_id, Unit.status == "vacant")
        .all()
    )

    vacant_responses = []
    for u in units:
        pkg_name = None
        garbage_fee = 0
        security_fee = 0
        service_charge = 0
        parking_fee = 0
        if u.package_id:
            pkg = db.query(RentPackage).filter(RentPackage.id == u.package_id).first()
            if pkg:
                pkg_name = pkg.name
                garbage_fee = pkg.garbage_fee
                security_fee = pkg.security_fee
                service_charge = pkg.service_charge
                parking_fee = pkg.parking_fee
        vacant_responses.append(VacantUnitResponse(
            id=u.id,
            unit_number=u.unit_number,
            unit_type=u.unit_type,
            monthly_rent=u.monthly_rent,
            package_id=u.package_id,
            package_name=pkg_name,
            garbage_fee=garbage_fee,
            security_fee=security_fee,
            service_charge=service_charge,
            parking_fee=parking_fee,
        ))

    return PropertyVacantResponse(
        id=prop.id,
        name=prop.name,
        location=prop.location,
        units=vacant_responses,
    )


@router.post("/register/apply", response_model=ApplyResponse)
def apply_for_unit(
    data: ApplyRequest,
    db: Session = Depends(get_db),
):
    unit = db.query(Unit).filter(Unit.id == data.unit_id).first()
    if not unit:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Unit not found")
    if unit.status != "vacant":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unit is no longer available")

    if data.email:
        existing = db.query(Tenant).filter(Tenant.email == data.email, Tenant.is_active == True).first()
        if existing:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="A tenant with this email already exists")

    deposit = unit.monthly_rent
    total_amount = unit.monthly_rent + deposit

    discount_amount = 0
    if data.voucher_code:
        voucher = redeem_voucher(db, data.voucher_code, None)
        if voucher:
            if voucher.type == "deposit_waiver":
                deposit = 0
            elif voucher.type == "discount":
                if voucher.discount_percent:
                    discount_amount = int(total_amount * voucher.discount_percent / 100)
                elif voucher.discount_amount:
                    discount_amount = voucher.discount_amount
            total_amount = unit.monthly_rent + deposit - discount_amount

    prop = db.query(Property).filter(Property.id == data.property_id).first()

    from app.core.config import settings

    mpesa_phone = data.phone

    if settings.DEBUG:
        mock_id = str(uuid.uuid4())
        reg = TemporaryRegistration(
            full_name=data.full_name,
            phone=data.phone,
            email=data.email,
            national_id=data.national_id,
            unit_id=data.unit_id,
            property_id=data.property_id,
            mpesa_phone=mpesa_phone,
            checkout_request_id=mock_id,
            status="pending",
            payment_amount=total_amount,
        )
        db.add(reg)
        db.commit()
        return ApplyResponse(
            checkout_request_id=mock_id,
            merchant_request_id=mock_id,
            amount=max(total_amount, 0),
            message=f"DEBUG: Move-in application received for {unit.unit_number}. Total: KES {max(total_amount, 0):,} (rent {unit.monthly_rent:,} + deposit {deposit:,})",
        )

    try:
        result = stk_push(
            phone=mpesa_phone,
            amount=max(total_amount, 0),
            account_reference=f"MOVEIN-{unit.unit_number}",
            transaction_desc=f"Move-in {prop.name} Unit {unit.unit_number}",
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Payment request failed: {str(e)}",
        )

    if result.get("ResponseCode") != "0":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result.get("ResponseDescription", "Payment request failed"),
        )

    reg = TemporaryRegistration(
        full_name=data.full_name,
        phone=data.phone,
        email=data.email,
        national_id=data.national_id,
        unit_id=data.unit_id,
        property_id=data.property_id,
        mpesa_phone=mpesa_phone,
        checkout_request_id=result["CheckoutRequestID"],
        status="pending",
        payment_amount=total_amount,
    )
    db.add(reg)
    db.commit()

    return ApplyResponse(
        checkout_request_id=result["CheckoutRequestID"],
        merchant_request_id=result["MerchantRequestID"],
        amount=max(total_amount, 0),
        message=f"Move-in application received for {unit.unit_number}. Check your phone for M-Pesa prompt.",
    )


@router.post("/register/confirm", response_model=ConfirmResponse)
def confirm_registration(
    data: ConfirmRequest,
    db: Session = Depends(get_db),
):
    from app.core.config import settings
    if not settings.DEBUG:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only available in DEBUG mode")

    reg = (
        db.query(TemporaryRegistration)
        .filter(TemporaryRegistration.checkout_request_id == data.checkout_request_id)
        .first()
    )
    if not reg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Registration not found")
    if reg.status != "pending":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Registration already {reg.status}")

    unit = db.query(Unit).filter(Unit.id == reg.unit_id).first()
    if not unit or unit.status != "vacant":
        reg.status = "expired"
        db.commit()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unit is no longer available")

    prop = db.query(Property).filter(Property.id == reg.property_id).first()

    login_email = reg.email if reg.email else f"tenant-{uuid.uuid4().hex[:8]}@kivora.app"
    password = secrets.token_urlsafe(10)
    user = User(
        email=login_email,
        hashed_password=hash_password(password),
        full_name=reg.full_name,
        phone=reg.phone,
        role="tenant",
    )
    db.add(user)
    db.flush()

    tenant = Tenant(
        user_id=user.id,
        unit_id=reg.unit_id,
        full_name=reg.full_name,
        phone=reg.phone,
        national_id=reg.national_id,
        email=reg.email,
        move_in_date=datetime.now(timezone.utc),
        monthly_rent=unit.monthly_rent,
        package_id=unit.package_id,
        current_balance=0,
        is_active=True,
        mpesa_account_number=f"KVR-{uuid.uuid4().hex[:8].upper()}",
    )
    db.add(tenant)
    db.flush()

    if reg.email:
        existing_user_dup = db.query(User).filter(User.email == reg.email, User.id != user.id).first()
        if existing_user_dup:
            user.email = login_email

    unit.status = "occupied"
    db.flush()

    now = datetime.now(timezone.utc)
    year, month = now.year, now.month
    _, last_day = calendar.monthrange(year, month)
    period_start = datetime(year, month, 1, tzinfo=timezone.utc)
    period_end = datetime(year, month, last_day, 23, 59, 59, tzinfo=timezone.utc)
    due_date = period_end + timedelta(days=5)

    rent_amount = unit.monthly_rent
    garbage_fee = 0
    security_fee = 0
    service_charge = 0
    parking_fee = 0
    if unit.package_id:
        pkg = db.query(RentPackage).filter(RentPackage.id == unit.package_id).first()
        if pkg:
            garbage_fee = pkg.garbage_fee
            security_fee = pkg.security_fee
            service_charge = pkg.service_charge
            parking_fee = pkg.parking_fee

    total_monthly = rent_amount + garbage_fee + security_fee + service_charge + parking_fee

    last_bill = (
        db.query(Bill)
        .filter(Bill.bill_number.like(f"BILL-{year:04d}{month:02d}-%"))
        .order_by(Bill.bill_number.desc())
        .first()
    )
    seq = int(last_bill.bill_number.rsplit("-", 1)[-1]) + 1 if last_bill else 1
    bill_number = f"BILL-{year:04d}{month:02d}-{seq:04d}"

    bill = Bill(
        bill_number=bill_number,
        tenant_id=tenant.id,
        unit_id=tenant.unit_id,
        property_id=prop.id,
        billing_period_start=period_start,
        billing_period_end=period_end,
        due_date=due_date,
        rent_amount=rent_amount,
        garbage_fee=garbage_fee,
        security_fee=security_fee,
        service_charge=service_charge,
        parking_fee=parking_fee,
        total_amount=total_monthly,
        paid_amount=0,
        balance=total_monthly,
        status="unpaid",
    )
    db.add(bill)
    db.flush()

    deposit_amount = unit.monthly_rent
    deposit_bill_number = f"BILL-{year:04d}{month:02d}-{seq + 1:04d}"
    deposit_bill = Bill(
        bill_number=deposit_bill_number,
        tenant_id=tenant.id,
        unit_id=tenant.unit_id,
        property_id=prop.id,
        billing_period_start=period_start,
        billing_period_end=period_end,
        due_date=due_date,
        rent_amount=0,
        total_amount=deposit_amount,
        paid_amount=0,
        balance=deposit_amount,
        status="unpaid",
        notes="Security deposit",
    )
    db.add(deposit_bill)
    db.flush()

    deposit_payment = Payment(
        payment_number=_generate_payment_number(db),
        receipt_number=generate_receipt_number(),
        tenant_id=tenant.id,
        bill_id=deposit_bill.id,
        amount=deposit_amount,
        payment_method="mpesa_paybill",
        reference=f"Deposit {unit.unit_number}",
        notes="Auto-reconciled move-in deposit",
        payment_date=datetime.now(timezone.utc),
    )
    db.add(deposit_payment)
    db.flush()

    deposit_bill.paid_amount = deposit_amount
    deposit_bill.balance = 0
    deposit_bill.status = "paid"

    mpesa_amount = reg.payment_amount
    mpesa_payment = MpesaPayment(
        checkout_request_id=reg.checkout_request_id,
        merchant_request_id=reg.checkout_request_id,
        phone=reg.mpesa_phone,
        amount=mpesa_amount,
        account_reference=f"MOVEIN-{unit.unit_number}",
        mpesa_receipt_number=f"MOCK{uuid.uuid4().hex[:8].upper()}",
        status="success",
        result_code="0",
        result_desc="The service request is processed successfully.",
        bill_id=deposit_bill.id,
        tenant_id=tenant.id,
        payment_id=deposit_payment.id,
    )
    db.add(mpesa_payment)

    reg.status = "paid"
    prop.total_units = (prop.total_units or 0) + 1
    db.commit()

    return ConfirmResponse(
        status="success",
        login_email=login_email,
        login_password=password,
        tenant_name=tenant.full_name,
        unit_number=unit.unit_number,
        bill_number=bill.bill_number,
        property_name=prop.name,
        message=f"Welcome to {prop.name}! Your unit {unit.unit_number} is ready.",
    )

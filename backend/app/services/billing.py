import calendar
from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.models.bill import Bill
from app.models.rent_package import RentPackage
from app.models.tenant import Tenant
from app.models.unit import Unit


def _generate_bill_number(db: Session, year: int, month: int) -> str:
    prefix = f"BILL-{year:04d}{month:02d}-"
    last = (
        db.query(Bill)
        .filter(Bill.bill_number.like(f"{prefix}%"))
        .order_by(Bill.bill_number.desc())
        .first()
    )
    if last:
        seq = int(last.bill_number.rsplit("-", 1)[-1]) + 1
    else:
        seq = 1
    return f"{prefix}{seq:04d}"


def generate_bills_for_period(
    db: Session,
    year: int,
    month: int,
    property_id: str | None = None,
) -> list[Bill]:
    query = db.query(Tenant).filter(Tenant.is_active == True)
    query = query.join(Unit, Tenant.unit_id == Unit.id)
    if property_id:
        query = query.filter(Unit.property_id == property_id)

    tenants = query.all()
    _, last_day = calendar.monthrange(year, month)
    period_start = datetime(year, month, 1, tzinfo=timezone.utc)
    period_end = datetime(year, month, last_day, 23, 59, 59, tzinfo=timezone.utc)
    due_date = period_end + timedelta(days=5)

    created = []

    for tenant in tenants:
        existing = (
            db.query(Bill)
            .filter(
                Bill.tenant_id == tenant.id,
                Bill.billing_period_start == period_start,
            )
            .first()
        )
        if existing:
            continue

        rent_amount = tenant.monthly_rent
        garbage_fee = 0
        security_fee = 0
        service_charge = 0
        parking_fee = 0

        if tenant.package_id:
            pkg = db.query(RentPackage).filter(RentPackage.id == tenant.package_id).first()
            if pkg:
                rent_amount = pkg.monthly_rent
                garbage_fee = pkg.garbage_fee
                security_fee = pkg.security_fee
                service_charge = pkg.service_charge
                parking_fee = pkg.parking_fee

        total = rent_amount + garbage_fee + security_fee + service_charge + parking_fee

        bill = Bill(
            bill_number=_generate_bill_number(db, year, month),
            tenant_id=tenant.id,
            unit_id=tenant.unit_id,
            property_id=tenant.unit.property_id,
            billing_period_start=period_start,
            billing_period_end=period_end,
            due_date=due_date,
            rent_amount=rent_amount,
            garbage_fee=garbage_fee,
            security_fee=security_fee,
            service_charge=service_charge,
            parking_fee=parking_fee,
            total_amount=total,
            paid_amount=0,
            balance=total,
            status="unpaid",
        )
        db.add(bill)
        created.append(bill)

    db.commit()
    for bill in created:
        db.refresh(bill)
    return created

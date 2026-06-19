import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_role
from app.core.config import settings
from app.core.database import get_db
from app.models.bill import Bill
from app.models.mpesa_payment import MpesaPayment
from app.models.tenant import Tenant
from app.models.user import User
from app.services.mpesa import parse_callback, stk_push
from app.services.reconciliation import reconcile_mpesa_payment

router = APIRouter()


class InitiateMpesaPaymentRequest(BaseModel):
    bill_id: str
    phone: str
    amount: int


class InitiateMpesaPaymentResponse(BaseModel):
    checkout_request_id: str
    merchant_request_id: str
    response_description: str


class MpesaStatusResponse(BaseModel):
    id: str
    checkout_request_id: str
    status: str
    amount: int
    phone: str
    mpesa_receipt_number: str | None
    result_desc: str | None


@router.post("/mpesa/initiate", response_model=InitiateMpesaPaymentResponse)
def initiate_mpesa_payment(
    data: InitiateMpesaPaymentRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role == "tenant":
        tenant = db.query(Tenant).filter(Tenant.user_id == current_user.id).first()
        if not tenant:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Tenant record not found")
        tenant_id = tenant.id
    else:
        bill = db.query(Bill).filter(Bill.id == data.bill_id).first()
        if not bill:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Bill not found")
        tenant_id = bill.tenant_id

    tenant = db.query(Tenant).filter(Tenant.id == tenant_id).first()
    if not tenant:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tenant not found")

    account_ref = tenant.mpesa_account_number or tenant.id[:12]

    if settings.DEBUG:
        mock_id = str(uuid.uuid4())
        mpesa_payment = MpesaPayment(
            checkout_request_id=mock_id,
            merchant_request_id=mock_id,
            phone=data.phone,
            amount=data.amount,
            account_reference=account_ref,
            status="pending",
            bill_id=data.bill_id,
            tenant_id=tenant.id,
        )
        db.add(mpesa_payment)
        db.commit()
        db.refresh(mpesa_payment)
        return InitiateMpesaPaymentResponse(
            checkout_request_id=mock_id,
            merchant_request_id=mock_id,
            response_description="DEBUG: simulated STK Push (no real M-Pesa call)",
        )

    try:
        result = stk_push(
            phone=data.phone,
            amount=data.amount,
            account_reference=account_ref,
            transaction_desc="Rent Payment",
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"M-Pesa request failed: {str(e)}",
        )

    if result.get("ResponseCode") != "0":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result.get("ResponseDescription", "M-Pesa request failed"),
        )

    mpesa_payment = MpesaPayment(
        checkout_request_id=result["CheckoutRequestID"],
        merchant_request_id=result["MerchantRequestID"],
        phone=data.phone,
        amount=data.amount,
        account_reference=account_ref,
        status="pending",
        bill_id=data.bill_id,
        tenant_id=tenant.id,
    )
    db.add(mpesa_payment)
    db.commit()
    db.refresh(mpesa_payment)

    return InitiateMpesaPaymentResponse(
        checkout_request_id=result["CheckoutRequestID"],
        merchant_request_id=result["MerchantRequestID"],
        response_description=result.get("ResponseDescription", ""),
    )


@router.post("/mpesa/callback")
async def mpesa_callback(
    payload: dict,
    db: Session = Depends(get_db),
):
    parsed = parse_callback(payload)
    checkout_request_id = parsed["checkout_request_id"]

    mpesa_payment = (
        db.query(MpesaPayment)
        .filter(MpesaPayment.checkout_request_id == checkout_request_id)
        .first()
    )
    if not mpesa_payment:
        return {"ResultCode": 0, "ResultDesc": "Accepted"}

    if mpesa_payment.status != "pending":
        return {"ResultCode": 0, "ResultDesc": "Already processed"}

    mpesa_payment.result_code = str(parsed["result_code"])
    mpesa_payment.result_desc = parsed["result_desc"]
    mpesa_payment.transaction_date = parsed.get("transaction_date")

    if parsed["result_code"] == 0:
        mpesa_payment.mpesa_receipt_number = parsed["mpesa_receipt_number"]
        mpesa_payment.amount = parsed["amount"] or mpesa_payment.amount
        mpesa_payment.phone = parsed["phone"] or mpesa_payment.phone

        reconcile_mpesa_payment(db, mpesa_payment)
    else:
        mpesa_payment.status = "failed"
        db.commit()

    return {"ResultCode": 0, "ResultDesc": "Accepted"}


@router.get("/mpesa/status/{checkout_request_id}", response_model=MpesaStatusResponse)
def get_mpesa_status(
    checkout_request_id: str,
    db: Session = Depends(get_db),
):
    mpesa_payment = (
        db.query(MpesaPayment)
        .filter(MpesaPayment.checkout_request_id == checkout_request_id)
        .first()
    )
    if not mpesa_payment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")

    return MpesaStatusResponse(
        id=mpesa_payment.id,
        checkout_request_id=mpesa_payment.checkout_request_id,
        status=mpesa_payment.status,
        amount=mpesa_payment.amount,
        phone=mpesa_payment.phone,
        mpesa_receipt_number=mpesa_payment.mpesa_receipt_number,
        result_desc=mpesa_payment.result_desc,
    )


@router.get("/mpesa/history")
def get_mpesa_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(MpesaPayment)

    if current_user.role == "tenant":
        tenant = db.query(Tenant).filter(Tenant.user_id == current_user.id).first()
        if not tenant:
            return []
        query = query.filter(MpesaPayment.tenant_id == tenant.id)

    payments = query.order_by(MpesaPayment.created_at.desc()).limit(50).all()
    return [
        {
            "id": p.id,
            "checkout_request_id": p.checkout_request_id,
            "phone": p.phone,
            "amount": p.amount,
            "account_reference": p.account_reference,
            "mpesa_receipt_number": p.mpesa_receipt_number,
            "status": p.status,
            "created_at": p.created_at.isoformat(),
        }
        for p in payments
    ]


class SimulateCallbackRequest(BaseModel):
    checkout_request_id: str


@router.post("/mpesa/simulate-callback")
def simulate_callback(
    data: SimulateCallbackRequest,
    db: Session = Depends(get_db),
):
    if not settings.DEBUG:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only available in DEBUG mode")

    mpesa_payment = (
        db.query(MpesaPayment)
        .filter(MpesaPayment.checkout_request_id == data.checkout_request_id)
        .first()
    )
    if not mpesa_payment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")
    if mpesa_payment.status != "pending":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Transaction already {mpesa_payment.status}")

    mpesa_payment.result_code = "0"
    mpesa_payment.result_desc = "The service request is processed successfully."
    mpesa_payment.mpesa_receipt_number = f"MOCK{uuid.uuid4().hex[:8].upper()}"
    mpesa_payment.transaction_date = datetime.now(timezone.utc).strftime("%Y%m%d%H%M%S")

    payment = reconcile_mpesa_payment(db, mpesa_payment)

    return {
        "status": "success",
        "mpesa_receipt_number": mpesa_payment.mpesa_receipt_number,
        "payment_id": payment.id,
        "payment_number": payment.payment_number,
        "receipt_number": payment.receipt_number,
        "amount": payment.amount,
        "bill_id": payment.bill_id,
    }

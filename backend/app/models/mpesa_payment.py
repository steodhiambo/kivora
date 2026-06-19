import uuid
from datetime import datetime, timezone

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class MpesaPayment(Base):
    __tablename__ = "mpesa_payments"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    checkout_request_id: Mapped[str] = mapped_column(String(100), index=True)
    merchant_request_id: Mapped[str] = mapped_column(String(100))
    phone: Mapped[str] = mapped_column(String(15))
    amount: Mapped[int] = mapped_column(Integer)
    account_reference: Mapped[str] = mapped_column(String(50), index=True)
    mpesa_receipt_number: Mapped[str] = mapped_column(String(50), nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="pending")
    result_code: Mapped[str] = mapped_column(String(10), nullable=True)
    result_desc: Mapped[str] = mapped_column(Text, nullable=True)
    transaction_date: Mapped[str] = mapped_column(String(20), nullable=True)
    bill_id: Mapped[str] = mapped_column(String(36), ForeignKey("bills.id"), nullable=True)
    tenant_id: Mapped[str] = mapped_column(String(36), ForeignKey("tenants.id"))
    payment_id: Mapped[str] = mapped_column(String(36), ForeignKey("payments.id"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    tenant = relationship("Tenant")
    bill = relationship("Bill")
    payment = relationship("Payment")

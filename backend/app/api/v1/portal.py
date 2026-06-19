from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.bill import Bill
from app.models.payment import Payment
from app.models.tenant import Tenant
from app.models.tenant_document import TenantDocument
from app.models.user import User

router = APIRouter()


class AutoPayUpdate(BaseModel):
    auto_pay_enabled: bool
    auto_pay_phone: str | None = None


def _get_tenant(db: Session, user: User) -> Tenant:
    if user.role != "tenant":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only tenants can access the portal")
    tenant = db.query(Tenant).filter(Tenant.user_id == user.id).first()
    if not tenant:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tenant profile not found")
    return tenant


@router.get("/portal/profile")
def portal_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    tenant = _get_tenant(db, current_user)
    return {
        "id": tenant.id,
        "full_name": tenant.full_name,
        "phone": tenant.phone,
        "email": tenant.email,
        "national_id": tenant.national_id,
        "unit_number": tenant.unit.unit_number if tenant.unit else None,
        "property_name": tenant.unit.property.name if tenant.unit and tenant.unit.property else None,
        "property_id": tenant.unit.property_id if tenant.unit else None,
        "monthly_rent": tenant.monthly_rent,
        "package_id": tenant.package_id,
        "current_balance": tenant.current_balance,
        "move_in_date": tenant.move_in_date.isoformat() if tenant.move_in_date else None,
        "is_active": tenant.is_active,
        "auto_pay_enabled": tenant.auto_pay_enabled,
        "auto_pay_phone": tenant.auto_pay_phone,
    }


@router.get("/portal/bills")
def portal_bills(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    tenant = _get_tenant(db, current_user)
    bills = db.query(Bill).filter(Bill.tenant_id == tenant.id).order_by(Bill.billing_period_start.desc()).all()
    return bills


@router.get("/portal/payments")
def portal_payments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    tenant = _get_tenant(db, current_user)
    payments = db.query(Payment).filter(Payment.tenant_id == tenant.id).order_by(Payment.payment_date.desc()).all()
    return payments


@router.get("/portal/documents")
def portal_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    tenant = _get_tenant(db, current_user)
    docs = db.query(TenantDocument).filter(TenantDocument.tenant_id == tenant.id).all()
    return docs


@router.get("/portal/auto-pay")
def portal_get_auto_pay(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    tenant = _get_tenant(db, current_user)
    return {"auto_pay_enabled": tenant.auto_pay_enabled, "auto_pay_phone": tenant.auto_pay_phone}


@router.put("/portal/auto-pay")
def portal_update_auto_pay(
    data: AutoPayUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    tenant = _get_tenant(db, current_user)
    tenant.auto_pay_enabled = data.auto_pay_enabled
    tenant.auto_pay_phone = data.auto_pay_phone
    db.commit()
    return {"auto_pay_enabled": tenant.auto_pay_enabled, "auto_pay_phone": tenant.auto_pay_phone}

import secrets
import string

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_role
from app.core.database import get_db
from app.models.property import Property
from app.models.user import User
from app.models.voucher import Voucher
from app.schemas.voucher import (
    VoucherCreate,
    VoucherResponse,
    VoucherUpdate,
    VoucherValidateRequest,
    VoucherValidateResponse,
)
from app.services.voucher import validate_voucher

router = APIRouter()


@router.get("/properties/{property_id}/vouchers", response_model=list[VoucherResponse])
def list_vouchers(
    property_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    prop = db.query(Property).filter(Property.id == property_id).first()
    if not prop:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Property not found")
    return db.query(Voucher).filter(Voucher.property_id == property_id).all()


@router.post("/properties/{property_id}/vouchers", response_model=VoucherResponse, status_code=status.HTTP_201_CREATED)
def create_voucher(
    property_id: str,
    data: VoucherCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("super_admin", "owner")),
):
    prop = db.query(Property).filter(Property.id == property_id).first()
    if not prop:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Property not found")
    existing = db.query(Voucher).filter(Voucher.code == data.code).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Voucher code already exists")
    voucher = Voucher(property_id=property_id, **data.model_dump())
    db.add(voucher)
    db.commit()
    db.refresh(voucher)
    return voucher


@router.post("/properties/{property_id}/vouchers/batch", response_model=list[VoucherResponse], status_code=status.HTTP_201_CREATED)
def generate_batch(
    property_id: str,
    count: int = 10,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("super_admin", "owner")),
):
    prop = db.query(Property).filter(Property.id == property_id).first()
    if not prop:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Property not found")
    vouchers = []
    for _ in range(count):
        code = "KVR-" + "".join(secrets.choice(string.ascii_uppercase + string.digits) for _ in range(8))
        voucher = Voucher(
            property_id=property_id,
            code=code,
            type="deposit_waiver",
            max_uses=1,
        )
        db.add(voucher)
        vouchers.append(voucher)
    db.commit()
    for v in vouchers:
        db.refresh(v)
    return vouchers


@router.get("/vouchers/{voucher_id}", response_model=VoucherResponse)
def get_voucher(
    voucher_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    voucher = db.query(Voucher).filter(Voucher.id == voucher_id).first()
    if not voucher:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Voucher not found")
    return voucher


@router.put("/vouchers/{voucher_id}", response_model=VoucherResponse)
def update_voucher(
    voucher_id: str,
    data: VoucherUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("super_admin", "owner")),
):
    voucher = db.query(Voucher).filter(Voucher.id == voucher_id).first()
    if not voucher:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Voucher not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(voucher, field, value)
    db.commit()
    db.refresh(voucher)
    return voucher


@router.delete("/vouchers/{voucher_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_voucher(
    voucher_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("super_admin", "owner")),
):
    voucher = db.query(Voucher).filter(Voucher.id == voucher_id).first()
    if not voucher:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Voucher not found")
    db.delete(voucher)
    db.commit()
    return None


@router.post("/vouchers/validate", response_model=VoucherValidateResponse)
def validate_voucher_endpoint(
    data: VoucherValidateRequest,
    db: Session = Depends(get_db),
):
    voucher = validate_voucher(db, data.code, data.property_id)
    if not voucher:
        return VoucherValidateResponse(valid=False, message="Invalid or expired voucher code")
    return VoucherValidateResponse(valid=True, voucher=voucher, message="Voucher is valid")

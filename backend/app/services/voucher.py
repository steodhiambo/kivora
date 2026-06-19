from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.voucher import Voucher


def validate_voucher(db: Session, code: str, property_id: str | None = None) -> Voucher | None:
    voucher = db.query(Voucher).filter(Voucher.code == code).first()
    if not voucher:
        return None
    if not voucher.is_active:
        return None
    if voucher.max_uses and voucher.use_count >= voucher.max_uses:
        return None
    if voucher.expires_at and voucher.expires_at < datetime.now(timezone.utc):
        return None
    if property_id and voucher.property_id != property_id:
        return None
    return voucher


def redeem_voucher(db: Session, code: str, property_id: str | None = None) -> Voucher | None:
    voucher = validate_voucher(db, code, property_id)
    if not voucher:
        return None
    voucher.use_count += 1
    db.commit()
    return voucher

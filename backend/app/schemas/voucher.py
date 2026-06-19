from datetime import datetime

from pydantic import BaseModel


class VoucherCreate(BaseModel):
    code: str
    type: str = "discount"
    discount_percent: int | None = None
    discount_amount: int | None = None
    max_uses: int = 1
    expires_at: datetime | None = None


class VoucherUpdate(BaseModel):
    type: str | None = None
    discount_percent: int | None = None
    discount_amount: int | None = None
    max_uses: int | None = None
    is_active: bool | None = None
    expires_at: datetime | None = None


class VoucherResponse(BaseModel):
    id: str
    property_id: str
    code: str
    type: str
    discount_percent: int | None = None
    discount_amount: int | None = None
    max_uses: int
    use_count: int
    is_active: bool
    expires_at: datetime | None = None
    created_at: datetime

    class Config:
        from_attributes = True


class VoucherValidateRequest(BaseModel):
    code: str
    property_id: str | None = None


class VoucherValidateResponse(BaseModel):
    valid: bool
    voucher: VoucherResponse | None = None
    message: str

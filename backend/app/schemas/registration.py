from pydantic import BaseModel


class VacantUnitResponse(BaseModel):
    id: str
    unit_number: str
    unit_type: str
    monthly_rent: int
    package_id: str | None = None
    package_name: str | None = None
    garbage_fee: int = 0
    security_fee: int = 0
    service_charge: int = 0
    parking_fee: int = 0
    description: str | None = None

    class Config:
        from_attributes = True


class PropertyVacantResponse(BaseModel):
    id: str
    name: str
    location: str | None = None
    units: list[VacantUnitResponse]


class ApplyRequest(BaseModel):
    full_name: str
    phone: str
    email: str | None = None
    national_id: str
    unit_id: str
    property_id: str
    voucher_code: str | None = None


class ApplyResponse(BaseModel):
    checkout_request_id: str
    merchant_request_id: str
    amount: int
    message: str


class ConfirmRequest(BaseModel):
    checkout_request_id: str


class ConfirmResponse(BaseModel):
    status: str
    login_email: str
    login_password: str
    tenant_name: str
    unit_number: str
    bill_number: str
    property_name: str
    message: str

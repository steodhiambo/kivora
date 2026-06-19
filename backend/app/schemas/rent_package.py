from pydantic import BaseModel


class RentPackageBase(BaseModel):
    name: str
    description: str | None = None
    monthly_rent: int = 0
    garbage_fee: int = 0
    security_fee: int = 0
    service_charge: int = 0
    parking_fee: int = 0
    is_active: bool = True


class RentPackageCreate(RentPackageBase):
    pass


class RentPackageUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    monthly_rent: int | None = None
    garbage_fee: int | None = None
    security_fee: int | None = None
    service_charge: int | None = None
    parking_fee: int | None = None
    is_active: bool | None = None


class RentPackageResponse(RentPackageBase):
    id: str
    property_id: str
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True

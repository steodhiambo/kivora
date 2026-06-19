import uuid
from datetime import datetime, timezone

from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Unit(Base):
    __tablename__ = "units"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    property_id: Mapped[str] = mapped_column(String(36), ForeignKey("properties.id"))
    unit_number: Mapped[str] = mapped_column(String(50))
    unit_type: Mapped[str] = mapped_column(String(50), default="bedsitter")
    monthly_rent: Mapped[int] = mapped_column(Integer, default=0)
    package_id: Mapped[str] = mapped_column(String(36), ForeignKey("rent_packages.id"), nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="vacant")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    property = relationship("Property", back_populates="units")
    tenants = relationship("Tenant", back_populates="unit", cascade="all, delete-orphan")

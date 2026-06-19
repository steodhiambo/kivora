from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.property import Property
from app.models.rent_package import RentPackage
from app.models.user import User
from app.schemas.rent_package import (
    RentPackageCreate,
    RentPackageResponse,
    RentPackageUpdate,
)
from app.api.deps import get_current_user, require_role

router = APIRouter()


@router.get("/properties/{property_id}/packages", response_model=list[RentPackageResponse])
def list_packages(
    property_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    prop = db.query(Property).filter(Property.id == property_id).first()
    if not prop:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Property not found")
    return db.query(RentPackage).filter(RentPackage.property_id == property_id).all()


@router.post("/properties/{property_id}/packages", response_model=RentPackageResponse, status_code=status.HTTP_201_CREATED)
def create_package(
    property_id: str,
    data: RentPackageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("super_admin", "owner")),
):
    prop = db.query(Property).filter(Property.id == property_id).first()
    if not prop:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Property not found")
    pkg = RentPackage(property_id=property_id, **data.model_dump())
    db.add(pkg)
    db.commit()
    db.refresh(pkg)
    return pkg


@router.get("/packages/{package_id}", response_model=RentPackageResponse)
def get_package(
    package_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    pkg = db.query(RentPackage).filter(RentPackage.id == package_id).first()
    if not pkg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Package not found")
    return pkg


@router.put("/packages/{package_id}", response_model=RentPackageResponse)
def update_package(
    package_id: str,
    data: RentPackageUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("super_admin", "owner")),
):
    pkg = db.query(RentPackage).filter(RentPackage.id == package_id).first()
    if not pkg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Package not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(pkg, field, value)
    db.commit()
    db.refresh(pkg)
    return pkg


@router.delete("/packages/{package_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_package(
    package_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("super_admin", "owner")),
):
    pkg = db.query(RentPackage).filter(RentPackage.id == package_id).first()
    if not pkg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Package not found")
    db.delete(pkg)
    db.commit()
    return None

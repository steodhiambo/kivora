from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import Base, engine
from app.api.v1 import auth, properties, units, tenants, bills, payments, maintenance, dashboard, reports, search, notifications, system_settings, mpesa, registration, rent_packages, vouchers, portal

Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.APP_NAME, version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1/auth", tags=["Auth"])
app.include_router(properties.router, prefix="/api/v1/properties", tags=["Properties"])
app.include_router(units.router, prefix="/api/v1", tags=["Units"])
app.include_router(tenants.router, prefix="/api/v1/tenants", tags=["Tenants"])
app.include_router(bills.router, prefix="/api/v1/bills", tags=["Bills"])
app.include_router(payments.router, prefix="/api/v1/payments", tags=["Payments"])
app.include_router(maintenance.router, prefix="/api/v1/maintenance", tags=["Maintenance"])
app.include_router(dashboard.router, prefix="/api/v1/dashboard", tags=["Dashboard"])
app.include_router(reports.router, prefix="/api/v1/reports", tags=["Reports"])
app.include_router(search.router, prefix="/api/v1/search", tags=["Search"])
app.include_router(notifications.router, prefix="/api/v1/notifications", tags=["Notifications"])
app.include_router(system_settings.router, prefix="/api/v1/settings", tags=["Settings"])
app.include_router(mpesa.router, prefix="/api/v1", tags=["M-Pesa"])
app.include_router(registration.router, prefix="/api/v1", tags=["Registration"])
app.include_router(rent_packages.router, prefix="/api/v1", tags=["Packages"])
app.include_router(vouchers.router, prefix="/api/v1", tags=["Vouchers"])
app.include_router(portal.router, prefix="/api/v1", tags=["Portal"])


@app.get("/api/health")
def health():
    return {"status": "ok", "app": settings.APP_NAME}

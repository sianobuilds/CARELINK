from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import Base, SessionLocal, engine
from app import models

# Import every model module before create_all() so metadata is complete.
from app.models import business_ext, security_ext, field_ext, finance_ext, intelligence_ext

from app.api.auth import router as auth_router
from app.api.members import router as members_router
from app.api.patients import router as patients_router
from app.api.workforce import router as workforce_router
from app.api.operations import router as operations_router
from app.api.dashboard import router as dashboard_router
from app.api.operations_v2 import router as operations_v2_router
from app.api.care_profiles import router as care_profiles_router
from app.api.visits import router as visits_router
from app.api.matching import router as matching_router
from app.api.business_ext import router as business_ext_router
from app.api.security_ext import router as security_router
from app.api.files_ext import router as files_router
from app.api.admin_ext import router as admin_router
from app.api.field_ext import router as field_ext_router
from app.api.finance_ext import router as finance_ext_router
from app.api.intelligence_ext import router as intelligence_ext_router

from app.services.carelink_store import initialize_database


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    initialize_database()

    db = SessionLocal()
    try:
        from app.models import Center, SubscriptionPlan

        if not db.query(Center).filter(Center.id == 1).first():
            db.add(Center(
                id=1,
                name="온유 방문간호센터",
                address="광주광역시 남구",
                status="active",
            ))

        if not db.query(SubscriptionPlan).first():
            db.add_all([
                SubscriptionPlan(name="STARTER", monthly_price=99000, max_staff=5),
                SubscriptionPlan(name="PRO", monthly_price=199000, max_staff=30),
                SubscriptionPlan(name="ENTERPRISE", monthly_price=0, max_staff=9999),
            ])
        db.commit()
    finally:
        db.close()

    yield


app = FastAPI(
    title="CARELINK API",
    description="Visiting Nursing Care & Workforce Platform",
    version="1.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

for router in (
    auth_router,
    members_router,
    patients_router,
    workforce_router,
    operations_router,
    dashboard_router,
    operations_v2_router,
    care_profiles_router,
    visits_router,
    matching_router,
    business_ext_router,
    security_router,
    files_router,
    admin_router,
    field_ext_router,
    finance_ext_router,
    intelligence_ext_router,
):
    app.include_router(router)


@app.get("/")
def root():
    return {
        "service": "CARELINK",
        "description": "Visiting Nursing Care Platform",
        "version": "1.1.0",
    }


@app.get("/health")
def health():
    return {"status": "healthy", "service": "CARELINK"}

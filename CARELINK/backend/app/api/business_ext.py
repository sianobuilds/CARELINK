from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.services.carelink_store import (
    get_db, PatientRecord, NurseRecord, AuditRecord
)

from app.models.business_ext import (
    Subscription, NurseApplication,
    MatchingRequest, CenterMember, NotificationRecord
)

router = APIRouter(
    prefix="/api/v2",
    tags=["CARELINK Business Management"]
)


def log(db, center, action, entity, entity_id):
    db.add(AuditRecord(
        center_id=center,
        action=action,
        entity_type=entity,
        entity_id=str(entity_id),
        description=action
    ))


class ApplicationInput(BaseModel):
    nurse_name: str
    phone: str | None = None
    specialty: str
    experience: int = Field(ge=0, le=70)
    license_number: str | None = None
    preferred_area: str
    available_time: str | None = None
    introduction: str | None = None


class MatchingInput(BaseModel):
    patient_id: int
    guardian_name: str
    guardian_phone: str | None = None
    specialty: str
    requested_area: str
    requested_time: str | None = None
    message: str | None = None


class SubscriptionInput(BaseModel):
    plan: str


class StatusInput(BaseModel):
    status: str


class AssignmentInput(BaseModel):
    nurse_id: int


class MemberInput(BaseModel):
    name: str
    email: str
    role: str = "staff"


class NotificationInput(BaseModel):
    recipient: str
    title: str
    message: str
    category: str = "general"


PLANS = {
    "STARTER": {"price": 49000, "name": "Starter"},
    "PRO": {"price": 99000, "name": "Professional"},
    "ENTERPRISE": {"price": 199000, "name": "Enterprise"}
}


# ------------------------------
# SUBSCRIPTIONS
# ------------------------------

@router.get("/subscriptions/plans")
def plans():
    return [
        {
            "code": key,
            "name": value["name"],
            "monthly_price": value["price"],
            "currency": "KRW"
        }
        for key, value in PLANS.items()
    ]


@router.get("/subscriptions")
def subscription(
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    rows = db.query(Subscription).filter_by(
        center_id=center_id
    ).order_by(Subscription.id.desc()).all()

    return [
        {
            "id": x.id,
            "plan": x.plan,
            "monthly_price": x.monthly_price,
            "status": x.status,
            "payment_status": x.payment_status,
            "started_at": x.started_at.isoformat(),
            "expires_at": x.expires_at.isoformat() if x.expires_at else None
        }
        for x in rows
    ]


@router.post("/subscriptions")
def subscribe(
    data: SubscriptionInput,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    plan = PLANS.get(data.plan.upper())
    if not plan:
        raise HTTPException(400, "지원하지 않는 요금제입니다.")

    current = db.query(Subscription).filter(
        Subscription.center_id == center_id,
        Subscription.status.in_(["trial", "active"])
    ).all()

    for item in current:
        item.status = "cancelled"

    row = Subscription(
        center_id=center_id,
        plan=data.plan.upper(),
        monthly_price=plan["price"],
        status="trial",
        payment_status="unpaid",
        expires_at=datetime.utcnow() + timedelta(days=14)
    )

    db.add(row)
    db.flush()
    log(db, center_id, "SUBSCRIPTION_CREATED", "SUBSCRIPTION", row.id)
    db.commit()

    return {
        "success": True,
        "subscription_id": row.id,
        "plan": row.plan,
        "trial_days": 14,
        "payment_required": True
    }


# ------------------------------
# NURSE RECRUITMENT
# ------------------------------

@router.get("/applications")
def applications(
    center_id: int = Query(1, gt=0),
    status: str | None = None,
    db: Session = Depends(get_db)
):
    query = db.query(NurseApplication).filter_by(
        center_id=center_id
    )
    if status:
        query = query.filter_by(status=status)

    return [
        {
            "id": x.id,
            "nurse_name": x.nurse_name,
            "specialty": x.specialty,
            "experience": x.experience,
            "preferred_area": x.preferred_area,
            "available_time": x.available_time,
            "introduction": x.introduction,
            "status": x.status,
            "created_at": x.created_at.isoformat()
        }
        for x in query.order_by(NurseApplication.id.desc()).all()
    ]


@router.post("/applications", status_code=201)
def apply_nurse(
    data: ApplicationInput,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    row = NurseApplication(
        center_id=center_id,
        **data.model_dump()
    )
    db.add(row)
    db.flush()

    log(db, center_id, "APPLICATION_RECEIVED", "APPLICATION", row.id)
    db.commit()

    return {"success": True, "application_id": row.id}


@router.patch("/applications/{application_id}")
def review_application(
    application_id: int,
    data: StatusInput,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    if data.status not in ["reviewing", "approved", "rejected", "hold"]:
        raise HTTPException(400, "잘못된 지원서 상태입니다.")

    row = db.query(NurseApplication).filter_by(
        id=application_id, center_id=center_id
    ).first()

    if not row:
        raise HTTPException(404, "지원서를 찾을 수 없습니다.")

    row.status = data.status

    if data.status == "approved":
        existing = db.query(NurseRecord).filter_by(
            center_id=center_id,
            name=row.nurse_name
        ).first()

        if not existing:
            db.add(NurseRecord(
                center_id=center_id,
                name=row.nurse_name,
                specialty=row.specialty,
                experience=row.experience,
                area=row.preferred_area,
                verified=False,
                active=False
            ))

    log(db, center_id, "APPLICATION_REVIEWED", "APPLICATION", row.id)
    db.commit()

    return {"success": True, "status": row.status}


# ------------------------------
# GUARDIAN MATCHING REQUEST
# ------------------------------

@router.get("/matching-requests")
def matching_requests(
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    rows = db.query(MatchingRequest).filter_by(
        center_id=center_id
    ).order_by(MatchingRequest.id.desc()).all()

    return [
        {
            "id": x.id,
            "patient_id": x.patient_id,
            "guardian_name": x.guardian_name,
            "specialty": x.specialty,
            "requested_area": x.requested_area,
            "requested_time": x.requested_time,
            "status": x.status,
            "assigned_nurse_id": x.assigned_nurse_id,
            "created_at": x.created_at.isoformat()
        }
        for x in rows
    ]


@router.post("/matching-requests", status_code=201)
def create_matching_request(
    data: MatchingInput,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    patient = db.query(PatientRecord).filter_by(
        id=data.patient_id,
        center_id=center_id
    ).first()

    if not patient:
        raise HTTPException(404, "환자를 찾을 수 없습니다.")

    row = MatchingRequest(
        center_id=center_id,
        **data.model_dump()
    )

    db.add(row)
    db.flush()
    log(db, center_id, "MATCHING_REQUEST_CREATED", "MATCHING", row.id)
    db.commit()

    return {"success": True, "request_id": row.id}


@router.patch("/matching-requests/{request_id}/assign")
def assign_matching(
    request_id: int,
    data: AssignmentInput,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    request = db.query(MatchingRequest).filter_by(
        id=request_id, center_id=center_id
    ).first()

    nurse = db.query(NurseRecord).filter_by(
        id=data.nurse_id,
        center_id=center_id
    ).first()

    if not request or not nurse:
        raise HTTPException(404, "신청 또는 간호사를 찾을 수 없습니다.")

    if not nurse.active or not nurse.verified:
        raise HTTPException(409, "자격 검증 및 활성화가 완료된 간호사만 배정할 수 있습니다.")

    if nurse.specialty != request.specialty:
        raise HTTPException(409, "전문 분야가 일치하지 않습니다.")

    request.assigned_nurse_id = nurse.id
    request.status = "assigned"

    log(db, center_id, "MATCHING_ASSIGNED", "MATCHING", request.id)
    db.commit()

    return {"success": True, "nurse_id": nurse.id}


@router.patch("/matching-requests/{request_id}")
def update_matching(
    request_id: int,
    data: StatusInput,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    allowed = ["received", "reviewing", "contacted", "assigned", "completed", "cancelled"]

    if data.status not in allowed:
        raise HTTPException(400, "잘못된 매칭 상태입니다.")

    row = db.query(MatchingRequest).filter_by(
        id=request_id, center_id=center_id
    ).first()

    if not row:
        raise HTTPException(404, "신청을 찾을 수 없습니다.")

    row.status = data.status
    db.commit()

    return {"success": True}


# ------------------------------
# CENTER STAFF
# ------------------------------

@router.get("/members")
def members(
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    rows = db.query(CenterMember).filter_by(
        center_id=center_id
    ).all()

    return [
        {
            "id": x.id,
            "name": x.name,
            "email": x.email,
            "role": x.role,
            "active": x.active
        }
        for x in rows
    ]


@router.post("/members", status_code=201)
def add_member(
    data: MemberInput,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    if data.role not in ["owner", "admin", "manager", "staff"]:
        raise HTTPException(400, "잘못된 역할입니다.")

    row = CenterMember(center_id=center_id, **data.model_dump())
    db.add(row)
    db.flush()
    log(db, center_id, "MEMBER_CREATED", "MEMBER", row.id)
    db.commit()

    return {"success": True, "id": row.id}


@router.patch("/members/{member_id}")
def update_member(
    member_id: int,
    active: bool,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    row = db.query(CenterMember).filter_by(
        id=member_id, center_id=center_id
    ).first()

    if not row:
        raise HTTPException(404, "구성원을 찾을 수 없습니다.")

    row.active = active
    db.commit()
    return {"success": True}


# ------------------------------
# NOTIFICATIONS
# ------------------------------

@router.get("/notifications")
def notifications(
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    rows = db.query(NotificationRecord).filter_by(
        center_id=center_id
    ).order_by(NotificationRecord.id.desc()).limit(100).all()

    return [
        {
            "id": x.id,
            "recipient": x.recipient,
            "title": x.title,
            "message": x.message,
            "category": x.category,
            "read": x.read,
            "created_at": x.created_at.isoformat()
        }
        for x in rows
    ]


@router.post("/notifications")
def send_notification(
    data: NotificationInput,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    row = NotificationRecord(
        center_id=center_id,
        **data.model_dump()
    )
    db.add(row)
    db.flush()
    log(db, center_id, "NOTIFICATION_CREATED", "NOTIFICATION", row.id)
    db.commit()

    return {"success": True, "id": row.id}

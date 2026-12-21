from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from app.core.database import get_db
from app.models import (
    Visit, VisitRecord, VisitVital,
    Patient, Nurse, CarePlan
)

router = APIRouter(prefix="/api/v1", tags=["Operations"])

DEFAULT_CENTER_ID = 1


class VisitCreate(BaseModel):
    patient_id: int
    nurse_id: int
    scheduled_at: datetime
    service_type: str


class RecordCreate(BaseModel):
    assessment: Optional[str] = None
    nursing_intervention: Optional[str] = None
    patient_response: Optional[str] = None
    special_notes: Optional[str] = None
    next_visit_plan: Optional[str] = None


class VitalCreate(BaseModel):
    temperature: Optional[float] = None
    systolic_bp: Optional[int] = None
    diastolic_bp: Optional[int] = None
    pulse: Optional[int] = None
    respiration: Optional[int] = None
    oxygen_saturation: Optional[float] = None
    blood_glucose: Optional[float] = None


@router.get("/visits")
def list_visits(
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Visit).filter(
        Visit.center_id == DEFAULT_CENTER_ID
    )

    if date_from:
        query = query.filter(Visit.scheduled_at >= date_from)

    if date_to:
        query = query.filter(Visit.scheduled_at <= date_to)

    if status:
        query = query.filter(Visit.status == status)

    visits = query.order_by(Visit.scheduled_at.asc()).all()

    return {
        "items": [
            {
                "id": v.id,
                "patient_id": v.patient_id,
                "nurse_id": v.nurse_id,
                "scheduled_at": v.scheduled_at,
                "status": v.status,
                "service_type": v.service_type,
                "started_at": v.started_at,
                "completed_at": v.completed_at
            } for v in visits
        ],
        "total": len(visits)
    }


@router.post("/visits", status_code=201)
def create_visit(data: VisitCreate, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(
        Patient.id == data.patient_id,
        Patient.center_id == DEFAULT_CENTER_ID
    ).first()

    nurse = db.query(Nurse).filter(
        Nurse.id == data.nurse_id,
        Nurse.status == "active"
    ).first()

    if not patient or not nurse:
        raise HTTPException(400, "환자 또는 활동 가능한 간호사를 확인해 주세요.")

    visit = Visit(
        center_id=DEFAULT_CENTER_ID,
        patient_id=data.patient_id,
        nurse_id=data.nurse_id,
        scheduled_at=data.scheduled_at,
        service_type=data.service_type
    )

    db.add(visit)
    db.commit()
    db.refresh(visit)

    return {"id": visit.id, "status": visit.status}


@router.patch("/visits/{visit_id}/status")
def update_visit_status(
    visit_id: int,
    status: str,
    db: Session = Depends(get_db)
):
    visit = db.query(Visit).filter(
        Visit.id == visit_id,
        Visit.center_id == DEFAULT_CENTER_ID
    ).first()

    if not visit:
        raise HTTPException(404, "방문 일정을 찾을 수 없습니다.")

    allowed = {"scheduled", "in_progress", "completed", "cancelled", "missed"}

    if status not in allowed:
        raise HTTPException(400, "잘못된 방문 상태입니다.")

    now = datetime.utcnow()

    if status == "in_progress":
        if visit.status != "scheduled":
            raise HTTPException(409, "시작할 수 없는 방문 상태입니다.")
        visit.started_at = now

    if status == "completed":
        if visit.status != "in_progress":
            raise HTTPException(409, "진행 중인 방문만 완료할 수 있습니다.")
        visit.completed_at = now

    visit.status = status
    db.commit()

    return {"id": visit.id, "status": visit.status}


@router.post("/visits/{visit_id}/record")
def save_visit_record(
    visit_id: int,
    data: RecordCreate,
    db: Session = Depends(get_db)
):
    visit = db.query(Visit).filter(
        Visit.id == visit_id,
        Visit.center_id == DEFAULT_CENTER_ID
    ).first()

    if not visit:
        raise HTTPException(404, "방문 일정을 찾을 수 없습니다.")

    record = db.query(VisitRecord).filter(
        VisitRecord.visit_id == visit_id
    ).first()

    if not record:
        record = VisitRecord(
            center_id=DEFAULT_CENTER_ID,
            visit_id=visit.id,
            patient_id=visit.patient_id,
            nurse_id=visit.nurse_id
        )
        db.add(record)

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(record, key, value)

    record.review_status = "submitted"
    record.submitted_at = datetime.utcnow()

    db.commit()
    return {"message": "방문 기록 저장 완료"}


@router.post("/visits/{visit_id}/vitals")
def save_vitals(
    visit_id: int,
    data: VitalCreate,
    db: Session = Depends(get_db)
):
    visit = db.query(Visit).filter(
        Visit.id == visit_id,
        Visit.center_id == DEFAULT_CENTER_ID
    ).first()

    if not visit:
        raise HTTPException(404, "방문 일정을 찾을 수 없습니다.")

    vital = VisitVital(
        visit_id=visit_id,
        **data.model_dump()
    )

    db.add(vital)
    db.commit()

    return {"message": "활력징후 저장 완료"}

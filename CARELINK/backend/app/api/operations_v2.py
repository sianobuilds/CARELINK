from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.services.carelink_store import (
    get_db, PatientRecord, NurseRecord,
    VisitRecord, AuditRecord
)

router = APIRouter(
    prefix="/api/v2",
    tags=["CARELINK Operations V2"]
)


class PatientCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    age: int | None = Field(default=None, ge=0, le=120)
    care_level: str
    specialty: str
    area: str


class NurseCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    specialty: str
    experience: int = Field(default=0, ge=0, le=70)
    area: str
    availability: str = "오전"
    verified: bool = False


class VisitCreate(BaseModel):
    patient_id: int
    nurse_id: int
    start_at: datetime
    duration_minutes: int = Field(default=60, gt=0, le=480)


def audit(db, center_id, action, entity, entity_id, description):
    db.add(AuditRecord(
        center_id=center_id,
        action=action,
        entity_type=entity,
        entity_id=str(entity_id),
        description=description
    ))


@router.get("/health")
def health():
    return {"success": True, "service": "CARELINK Operations V2"}


@router.get("/dashboard")
def dashboard(
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    patients = db.query(PatientRecord).filter(
        PatientRecord.center_id == center_id
    )
    nurses = db.query(NurseRecord).filter(
        NurseRecord.center_id == center_id
    )
    visits = db.query(VisitRecord).filter(
        VisitRecord.center_id == center_id
    )

    return {
        "patients": patients.count(),
        "active_nurses": nurses.filter(NurseRecord.active == True).count(),
        "verified_nurses": nurses.filter(NurseRecord.verified == True).count(),
        "total_visits": visits.count(),
        "completed_visits": visits.filter(
            VisitRecord.status == "completed"
        ).count(),
        "pending_matching": patients.filter(
            PatientRecord.status.in_(["신규 신청", "매칭 대기"])
        ).count()
    }


@router.get("/patients")
def list_patients(
    center_id: int = Query(1, gt=0),
    q: str = "",
    db: Session = Depends(get_db)
):
    query = db.query(PatientRecord).filter(
        PatientRecord.center_id == center_id
    )
    if q:
        query = query.filter(PatientRecord.name.contains(q))

    return [
        {
            "id": p.id,
            "name": p.name,
            "age": p.age,
            "grade": p.care_level,
            "specialty": p.specialty,
            "area": p.area,
            "status": p.status
        }
        for p in query.order_by(PatientRecord.id.desc()).all()
    ]


@router.post("/patients", status_code=201)
def create_patient(
    data: PatientCreate,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    p = PatientRecord(
        center_id=center_id,
        **data.model_dump()
    )
    db.add(p)
    db.flush()
    audit(db, center_id, "CREATE", "PATIENT", p.id, "환자 등록")
    db.commit()
    db.refresh(p)

    return {"success": True, "id": p.id}


@router.patch("/patients/{patient_id}")
def update_patient(
    patient_id: int,
    data: dict,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    allowed = {"name", "age", "care_level", "specialty", "area", "status"}
    if set(data) - allowed:
        raise HTTPException(400, "허용되지 않은 필드입니다.")

    p = db.query(PatientRecord).filter_by(
        id=patient_id, center_id=center_id
    ).first()

    if not p:
        raise HTTPException(404, "환자를 찾을 수 없습니다.")

    for key, value in data.items():
        setattr(p, key, value)

    audit(db, center_id, "UPDATE", "PATIENT", p.id, "환자 정보 수정")
    db.commit()
    return {"success": True}


@router.get("/nurses")
def list_nurses(
    center_id: int = Query(1, gt=0),
    q: str = "",
    db: Session = Depends(get_db)
):
    query = db.query(NurseRecord).filter(
        NurseRecord.center_id == center_id
    )
    if q:
        query = query.filter(NurseRecord.name.contains(q))

    return [
        {
            "id": n.id,
            "name": n.name,
            "specialty": n.specialty,
            "experience": n.experience,
            "area": n.area,
            "availability": n.availability,
            "workload": n.workload,
            "verified": n.verified,
            "status": "활동 중" if n.active else "비활성"
        }
        for n in query.order_by(NurseRecord.id.desc()).all()
    ]


@router.post("/nurses", status_code=201)
def create_nurse(
    data: NurseCreate,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    n = NurseRecord(center_id=center_id, **data.model_dump())
    db.add(n)
    db.flush()
    audit(db, center_id, "CREATE", "NURSE", n.id, "간호사 등록")
    db.commit()
    return {"success": True, "id": n.id}


@router.get("/visits")
def list_visits(
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    rows = db.query(VisitRecord).filter(
        VisitRecord.center_id == center_id
    ).order_by(VisitRecord.start_at).all()

    return [
        {
            "id": v.id,
            "patient_id": v.patient_id,
            "nurse_id": v.nurse_id,
            "start_at": v.start_at.isoformat(),
            "end_at": v.end_at.isoformat(),
            "status": v.status,
            "notes": v.notes
        }
        for v in rows
    ]


@router.post("/visits", status_code=201)
def create_visit(
    data: VisitCreate,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    patient = db.query(PatientRecord).filter_by(
        id=data.patient_id, center_id=center_id
    ).first()
    nurse = db.query(NurseRecord).filter_by(
        id=data.nurse_id, center_id=center_id
    ).first()

    if not patient or not nurse:
        raise HTTPException(404, "환자 또는 간호사를 찾을 수 없습니다.")

    if not nurse.active or not nurse.verified:
        raise HTTPException(409, "활동 중이며 자격 검증된 간호사만 배정할 수 있습니다.")

    end_at = data.start_at + timedelta(minutes=data.duration_minutes)

    conflict = db.query(VisitRecord).filter(
        VisitRecord.center_id == center_id,
        VisitRecord.nurse_id == nurse.id,
        VisitRecord.status.in_(["scheduled", "in_progress"]),
        VisitRecord.start_at < end_at,
        VisitRecord.end_at > data.start_at
    ).first()

    if conflict:
        raise HTTPException(409, "간호사 방문 일정이 중복됩니다.")

    visit = VisitRecord(
        center_id=center_id,
        patient_id=patient.id,
        nurse_id=nurse.id,
        start_at=data.start_at,
        end_at=end_at,
        status="scheduled"
    )

    db.add(visit)
    db.flush()
    audit(db, center_id, "CREATE", "VISIT", visit.id, "방문 일정 등록")
    db.commit()

    return {"success": True, "id": visit.id}


@router.patch("/visits/{visit_id}")
def update_visit(
    visit_id: int,
    status: str,
    notes: str | None = None,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    allowed = {"scheduled", "in_progress", "completed", "cancelled"}

    if status not in allowed:
        raise HTTPException(400, "잘못된 방문 상태입니다.")

    visit = db.query(VisitRecord).filter_by(
        id=visit_id, center_id=center_id
    ).first()

    if not visit:
        raise HTTPException(404, "방문 일정을 찾을 수 없습니다.")

    visit.status = status
    if notes is not None:
        visit.notes = notes

    audit(db, center_id, "UPDATE", "VISIT", visit.id, status)
    db.commit()
    return {"success": True}


@router.get("/audit-logs")
def audit_logs(
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    rows = db.query(AuditRecord).filter(
        AuditRecord.center_id == center_id
    ).order_by(AuditRecord.created_at.desc()).limit(100).all()

    return [
        {
            "id": x.id,
            "action": x.action,
            "entity_type": x.entity_type,
            "entity_id": x.entity_id,
            "description": x.description,
            "created_at": x.created_at.isoformat()
        }
        for x in rows
    ]


from app.services.carelink_store import CareRecord, DocumentRecord


class CareRecordCreate(BaseModel):
    patient_id: int
    nurse_id: int
    visit_id: int | None = None
    record_type: str
    content: str = Field(min_length=1, max_length=10000)
    observations: str | None = None


class DocumentCreate(BaseModel):
    document_type: str
    title: str
    patient_id: int | None = None
    nurse_id: int | None = None


@router.get("/matching/{patient_id}")
def database_matching(
    patient_id: int,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    patient = db.query(PatientRecord).filter_by(
        id=patient_id, center_id=center_id
    ).first()

    if not patient:
        raise HTTPException(404, "환자를 찾을 수 없습니다.")

    nurses = db.query(NurseRecord).filter_by(
        center_id=center_id, active=True
    ).all()

    results = []

    for nurse in nurses:
        specialty = 30 if nurse.specialty == patient.specialty else 0
        area = 20 if nurse.area == patient.area else 8
        verification = 20 if nurse.verified else 0
        experience = min(nurse.experience / 15, 1) * 20
        workload = max(0, (1 - nurse.workload / 100)) * 10

        score = round(
            specialty + area + verification + experience + workload, 2
        )

        eligible = (
            nurse.verified
            and nurse.active
            and nurse.specialty == patient.specialty
            and nurse.workload < 100
        )

        results.append({
            "nurse_id": nurse.id,
            "name": nurse.name,
            "specialty": nurse.specialty,
            "area": nurse.area,
            "experience": nurse.experience,
            "workload": nurse.workload,
            "verified": nurse.verified,
            "score": score,
            "eligible": eligible,
            "reasons": [
                x for x, condition in [
                    ("전문 분야 일치", specialty == 30),
                    ("활동 지역 일치", area == 20),
                    ("자격 검증 완료", verification == 20),
                    ("경력 평가 반영", experience > 0),
                ] if condition
            ]
        })

    results.sort(
        key=lambda x: (x["eligible"], x["score"]),
        reverse=True
    )

    return {
        "patient_id": patient.id,
        "patient_name": patient.name,
        "specialty": patient.specialty,
        "recommendations": results,
        "eligible_count": sum(x["eligible"] for x in results)
    }


@router.get("/care-records")
def list_care_records(
    patient_id: int | None = None,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    query = db.query(CareRecord).filter(
        CareRecord.center_id == center_id
    )

    if patient_id is not None:
        query = query.filter(CareRecord.patient_id == patient_id)

    return [
        {
            "id": r.id,
            "patient_id": r.patient_id,
            "nurse_id": r.nurse_id,
            "visit_id": r.visit_id,
            "record_type": r.record_type,
            "content": r.content,
            "observations": r.observations,
            "created_at": r.created_at.isoformat()
        }
        for r in query.order_by(CareRecord.created_at.desc()).all()
    ]


@router.post("/care-records", status_code=201)
def create_care_record(
    data: CareRecordCreate,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    patient = db.query(PatientRecord).filter_by(
        id=data.patient_id, center_id=center_id
    ).first()

    nurse = db.query(NurseRecord).filter_by(
        id=data.nurse_id, center_id=center_id
    ).first()

    if not patient or not nurse:
        raise HTTPException(404, "환자 또는 간호사를 찾을 수 없습니다.")

    record = CareRecord(
        center_id=center_id,
        **data.model_dump()
    )

    db.add(record)
    db.flush()

    audit(
        db, center_id, "CREATE",
        "CARE_RECORD", record.id, "간호 수행 기록 등록"
    )

    db.commit()

    return {"success": True, "id": record.id}


@router.get("/documents")
def list_documents(
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    rows = db.query(DocumentRecord).filter_by(
        center_id=center_id
    ).order_by(DocumentRecord.created_at.desc()).all()

    return [
        {
            "id": d.id,
            "document_type": d.document_type,
            "title": d.title,
            "patient_id": d.patient_id,
            "nurse_id": d.nurse_id,
            "status": d.status,
            "created_at": d.created_at.isoformat()
        }
        for d in rows
    ]


@router.post("/documents", status_code=201)
def create_document(
    data: DocumentCreate,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    if data.patient_id is not None:
        patient = db.query(PatientRecord).filter_by(
            id=data.patient_id, center_id=center_id
        ).first()
        if not patient:
            raise HTTPException(404, "환자를 찾을 수 없습니다.")

    if data.nurse_id is not None:
        nurse = db.query(NurseRecord).filter_by(
            id=data.nurse_id, center_id=center_id
        ).first()
        if not nurse:
            raise HTTPException(404, "간호사를 찾을 수 없습니다.")

    doc = DocumentRecord(
        center_id=center_id,
        **data.model_dump()
    )

    db.add(doc)
    db.flush()

    audit(
        db, center_id, "CREATE",
        "DOCUMENT", doc.id, "문서 메타데이터 등록"
    )

    db.commit()

    return {"success": True, "id": doc.id}


from app.services.carelink_store import CareRecord, DocumentRecord


class CareRecordCreate(BaseModel):
    patient_id: int
    nurse_id: int
    visit_id: int | None = None
    record_type: str
    content: str = Field(min_length=1, max_length=10000)
    observations: str | None = None


class DocumentCreate(BaseModel):
    document_type: str
    title: str
    patient_id: int | None = None
    nurse_id: int | None = None


@router.get("/matching/{patient_id}")
def database_matching(
    patient_id: int,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    patient = db.query(PatientRecord).filter_by(
        id=patient_id, center_id=center_id
    ).first()

    if not patient:
        raise HTTPException(404, "환자를 찾을 수 없습니다.")

    nurses = db.query(NurseRecord).filter_by(
        center_id=center_id, active=True
    ).all()

    results = []

    for nurse in nurses:
        specialty = 30 if nurse.specialty == patient.specialty else 0
        area = 20 if nurse.area == patient.area else 8
        verification = 20 if nurse.verified else 0
        experience = min(nurse.experience / 15, 1) * 20
        workload = max(0, (1 - nurse.workload / 100)) * 10

        score = round(
            specialty + area + verification + experience + workload, 2
        )

        eligible = (
            nurse.verified
            and nurse.active
            and nurse.specialty == patient.specialty
            and nurse.workload < 100
        )

        results.append({
            "nurse_id": nurse.id,
            "name": nurse.name,
            "specialty": nurse.specialty,
            "area": nurse.area,
            "experience": nurse.experience,
            "workload": nurse.workload,
            "verified": nurse.verified,
            "score": score,
            "eligible": eligible,
            "reasons": [
                x for x, condition in [
                    ("전문 분야 일치", specialty == 30),
                    ("활동 지역 일치", area == 20),
                    ("자격 검증 완료", verification == 20),
                    ("경력 평가 반영", experience > 0),
                ] if condition
            ]
        })

    results.sort(
        key=lambda x: (x["eligible"], x["score"]),
        reverse=True
    )

    return {
        "patient_id": patient.id,
        "patient_name": patient.name,
        "specialty": patient.specialty,
        "recommendations": results,
        "eligible_count": sum(x["eligible"] for x in results)
    }


@router.get("/care-records")
def list_care_records(
    patient_id: int | None = None,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    query = db.query(CareRecord).filter(
        CareRecord.center_id == center_id
    )

    if patient_id is not None:
        query = query.filter(CareRecord.patient_id == patient_id)

    return [
        {
            "id": r.id,
            "patient_id": r.patient_id,
            "nurse_id": r.nurse_id,
            "visit_id": r.visit_id,
            "record_type": r.record_type,
            "content": r.content,
            "observations": r.observations,
            "created_at": r.created_at.isoformat()
        }
        for r in query.order_by(CareRecord.created_at.desc()).all()
    ]


@router.post("/care-records", status_code=201)
def create_care_record(
    data: CareRecordCreate,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    patient = db.query(PatientRecord).filter_by(
        id=data.patient_id, center_id=center_id
    ).first()

    nurse = db.query(NurseRecord).filter_by(
        id=data.nurse_id, center_id=center_id
    ).first()

    if not patient or not nurse:
        raise HTTPException(404, "환자 또는 간호사를 찾을 수 없습니다.")

    record = CareRecord(
        center_id=center_id,
        **data.model_dump()
    )

    db.add(record)
    db.flush()

    audit(
        db, center_id, "CREATE",
        "CARE_RECORD", record.id, "간호 수행 기록 등록"
    )

    db.commit()

    return {"success": True, "id": record.id}


@router.get("/documents")
def list_documents(
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    rows = db.query(DocumentRecord).filter_by(
        center_id=center_id
    ).order_by(DocumentRecord.created_at.desc()).all()

    return [
        {
            "id": d.id,
            "document_type": d.document_type,
            "title": d.title,
            "patient_id": d.patient_id,
            "nurse_id": d.nurse_id,
            "status": d.status,
            "created_at": d.created_at.isoformat()
        }
        for d in rows
    ]


@router.post("/documents", status_code=201)
def create_document(
    data: DocumentCreate,
    center_id: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    if data.patient_id is not None:
        patient = db.query(PatientRecord).filter_by(
            id=data.patient_id, center_id=center_id
        ).first()
        if not patient:
            raise HTTPException(404, "환자를 찾을 수 없습니다.")

    if data.nurse_id is not None:
        nurse = db.query(NurseRecord).filter_by(
            id=data.nurse_id, center_id=center_id
        ).first()
        if not nurse:
            raise HTTPException(404, "간호사를 찾을 수 없습니다.")

    doc = DocumentRecord(
        center_id=center_id,
        **data.model_dump()
    )

    db.add(doc)
    db.flush()

    audit(
        db, center_id, "CREATE",
        "DOCUMENT", doc.id, "문서 메타데이터 등록"
    )

    db.commit()

    return {"success": True, "id": doc.id}

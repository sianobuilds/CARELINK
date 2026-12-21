import csv
import io

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.services.carelink_store import (
    get_db, PatientRecord, NurseRecord,
    VisitRecord, AuditRecord, CareRecord
)
from app.models.business_ext import (
    NurseApplication, MatchingRequest, Subscription
)
from app.api.security_ext import require_roles

router = APIRouter(prefix="/api/v2/admin", tags=["Admin Analytics"])


@router.get("/overview")
def overview(
    account=Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db)
):
    center = account.center_id

    def count(model):
        return db.query(model).filter_by(center_id=center).count()

    completed = db.query(VisitRecord).filter_by(
        center_id=center, status="completed"
    ).count()

    total = count(VisitRecord)

    return {
        "patients": count(PatientRecord),
        "nurses": count(NurseRecord),
        "visits": total,
        "completed_visits": completed,
        "completion_rate": round(completed / total * 100, 1) if total else 0,
        "care_records": count(CareRecord),
        "applications": count(NurseApplication),
        "matching_requests": count(MatchingRequest),
        "subscriptions": count(Subscription),
        "audit_events": count(AuditRecord)
    }


@router.get("/activity")
def activity(
    account=Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db)
):
    rows = db.query(AuditRecord).filter_by(
        center_id=account.center_id
    ).order_by(AuditRecord.created_at.desc()).limit(100).all()

    return [
        {
            "id": x.id,
            "action": x.action,
            "entity": x.entity_type,
            "entity_id": x.entity_id,
            "description": x.description,
            "created_at": x.created_at.isoformat()
        } for x in rows
    ]


@router.get("/export/patients")
def export_patients(
    account=Depends(require_roles("owner", "admin")),
    db: Session = Depends(get_db)
):
    rows = db.query(PatientRecord).filter_by(
        center_id=account.center_id
    ).all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "Name", "Age", "Care Level", "Specialty", "Area", "Status"])

    for x in rows:
        writer.writerow([
            x.id, x.name, x.age, x.care_level,
            x.specialty, x.area, x.status
        ])

    content = "\ufeff" + output.getvalue()

    return StreamingResponse(
        iter([content]),
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": "attachment; filename=carelink_patients.csv"
        }
    )


@router.get("/export/visits")
def export_visits(
    account=Depends(require_roles("owner", "admin")),
    db: Session = Depends(get_db)
):
    rows = db.query(VisitRecord).filter_by(
        center_id=account.center_id
    ).all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "Patient ID", "Nurse ID", "Start", "End", "Status"])

    for x in rows:
        writer.writerow([
            x.id, x.patient_id, x.nurse_id,
            x.start_at.isoformat(), x.end_at.isoformat(), x.status
        ])

    return StreamingResponse(
        iter(["\ufeff" + output.getvalue()]),
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": "attachment; filename=carelink_visits.csv"
        }
    )

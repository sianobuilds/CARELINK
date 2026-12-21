from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.models import (
    Patient, Nurse, MatchRequest,
    Visit, JobPosting, JobApplication
)

router = APIRouter(prefix="/api/v1/dashboard", tags=["Dashboard"])

DEFAULT_CENTER_ID = 1


@router.get("/overview")
def overview(db: Session = Depends(get_db)):
    patients = db.query(func.count(Patient.id)).filter(
        Patient.center_id == DEFAULT_CENTER_ID
    ).scalar() or 0

    nurses = db.query(func.count(Nurse.id)).filter(
        Nurse.center_id == DEFAULT_CENTER_ID,
        Nurse.status == "active"
    ).scalar() or 0

    pending_matches = db.query(func.count(MatchRequest.id)).filter(
        MatchRequest.center_id == DEFAULT_CENTER_ID,
        MatchRequest.status.in_(["requested", "reviewing"])
    ).scalar() or 0

    active_visits = db.query(func.count(Visit.id)).filter(
        Visit.center_id == DEFAULT_CENTER_ID,
        Visit.status.in_(["scheduled", "in_progress"])
    ).scalar() or 0

    completed_visits = db.query(func.count(Visit.id)).filter(
        Visit.center_id == DEFAULT_CENTER_ID,
        Visit.status == "completed"
    ).scalar() or 0

    published_jobs = db.query(func.count(JobPosting.id)).filter(
        JobPosting.center_id == DEFAULT_CENTER_ID,
        JobPosting.status == "published"
    ).scalar() or 0

    applications = db.query(func.count(JobApplication.id)).filter(
        JobApplication.center_id == DEFAULT_CENTER_ID
    ).scalar() or 0

    return {
        "patients": patients,
        "active_nurses": nurses,
        "pending_matches": pending_matches,
        "active_visits": active_visits,
        "completed_visits": completed_visits,
        "published_jobs": published_jobs,
        "job_applications": applications
    }

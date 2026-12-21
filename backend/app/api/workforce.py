from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

from app.core.database import get_db
from app.models import Nurse, MatchRequest, Patient, JobPosting, JobApplication

router = APIRouter(prefix="/api/v1", tags=["Workforce"])

DEFAULT_CENTER_ID = 1


class NurseCreate(BaseModel):
    name: str
    license_number: Optional[str] = None
    experience_years: int = 0
    specialties: list[str] = []
    available_regions: list[str] = []
    introduction: Optional[str] = None


class MatchCreate(BaseModel):
    patient_id: int
    nurse_id: Optional[int] = None
    specialty: str
    preferred_region: Optional[str] = None
    preferred_time: Optional[str] = None


class JobCreate(BaseModel):
    title: str
    specialty: str
    employment_type: str
    region: str
    description: str
    requirements: Optional[str] = None
    salary_description: Optional[str] = None


class ApplicationCreate(BaseModel):
    nurse_id: int
    introduction: Optional[str] = None


@router.get("/nurses")
def list_nurses(
    q: str = "",
    specialty: str = "",
    region: str = "",
    db: Session = Depends(get_db)
):
    query = db.query(Nurse).filter(
        or_(
            Nurse.center_id == DEFAULT_CENTER_ID,
            Nurse.center_id.is_(None)
        )
    )

    if q:
        query = query.filter(Nurse.name.ilike(f"%{q}%"))

    if specialty:
        query = query.filter(Nurse.specialties.ilike(f"%{specialty}%"))

    if region:
        query = query.filter(Nurse.available_regions.ilike(f"%{region}%"))

    nurses = query.order_by(Nurse.created_at.desc()).all()

    return {
        "items": [
            {
                "id": n.id,
                "name": n.name,
                "experience_years": n.experience_years,
                "specialties": n.specialties.split(","),
                "available_regions": n.available_regions.split(","),
                "license_verified": n.license_verified,
                "status": n.status
            }
            for n in nurses
        ],
        "total": len(nurses)
    }


@router.post("/nurses", status_code=201)
def create_nurse(data: NurseCreate, db: Session = Depends(get_db)):
    nurse = Nurse(
        center_id=DEFAULT_CENTER_ID,
        name=data.name,
        license_number=data.license_number,
        experience_years=data.experience_years,
        specialties=",".join(data.specialties),
        available_regions=",".join(data.available_regions),
        introduction=data.introduction,
        status="pending"
    )
    db.add(nurse)
    db.commit()
    db.refresh(nurse)
    return {"id": nurse.id, "message": "간호사 등록 완료"}


@router.post("/matches", status_code=201)
def create_match(data: MatchCreate, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(
        Patient.id == data.patient_id,
        Patient.center_id == DEFAULT_CENTER_ID
    ).first()

    if not patient:
        raise HTTPException(404, "환자를 찾을 수 없습니다.")

    if data.nurse_id:
        nurse = db.query(Nurse).filter(
            Nurse.id == data.nurse_id,
            Nurse.status == "active"
        ).first()

        if not nurse:
            raise HTTPException(404, "배정 가능한 간호사가 없습니다.")

    match = MatchRequest(
        center_id=DEFAULT_CENTER_ID,
        patient_id=data.patient_id,
        nurse_id=data.nurse_id,
        specialty=data.specialty,
        preferred_region=data.preferred_region,
        preferred_time=data.preferred_time,
        status="requested"
    )

    db.add(match)
    db.commit()
    db.refresh(match)

    return {"id": match.id, "status": match.status}


@router.get("/matches")
def list_matches(db: Session = Depends(get_db)):
    matches = db.query(MatchRequest).filter(
        MatchRequest.center_id == DEFAULT_CENTER_ID
    ).order_by(MatchRequest.created_at.desc()).all()

    return {
        "items": [
            {
                "id": m.id,
                "patient_id": m.patient_id,
                "nurse_id": m.nurse_id,
                "specialty": m.specialty,
                "region": m.preferred_region,
                "time": m.preferred_time,
                "score": m.compatibility_score,
                "status": m.status
            } for m in matches
        ],
        "total": len(matches)
    }


@router.patch("/matches/{match_id}")
def update_match(
    match_id: int,
    status: str,
    db: Session = Depends(get_db)
):
    allowed = {
        "requested", "reviewing", "accepted",
        "rejected", "assigned", "cancelled"
    }

    if status not in allowed:
        raise HTTPException(400, "허용되지 않는 매칭 상태입니다.")

    match = db.query(MatchRequest).filter(
        MatchRequest.id == match_id,
        MatchRequest.center_id == DEFAULT_CENTER_ID
    ).first()

    if not match:
        raise HTTPException(404, "매칭 요청을 찾을 수 없습니다.")

    match.status = status
    db.commit()

    return {"message": "매칭 상태 변경 완료", "status": status}


@router.post("/jobs", status_code=201)
def create_job(data: JobCreate, db: Session = Depends(get_db)):
    job = JobPosting(
        center_id=DEFAULT_CENTER_ID,
        **data.model_dump()
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return {"id": job.id, "message": "구인 공고 등록 완료"}


@router.get("/jobs")
def list_jobs(db: Session = Depends(get_db)):
    jobs = db.query(JobPosting).filter(
        JobPosting.status == "published"
    ).order_by(JobPosting.created_at.desc()).all()

    return {
        "items": [
            {
                "id": j.id,
                "title": j.title,
                "specialty": j.specialty,
                "region": j.region,
                "employment_type": j.employment_type,
                "description": j.description,
                "status": j.status
            } for j in jobs
        ],
        "total": len(jobs)
    }


@router.post("/jobs/{job_id}/applications", status_code=201)
def apply_job(
    job_id: int,
    data: ApplicationCreate,
    db: Session = Depends(get_db)
):
    job = db.query(JobPosting).filter(
        JobPosting.id == job_id,
        JobPosting.status == "published"
    ).first()

    if not job:
        raise HTTPException(404, "구인 공고를 찾을 수 없습니다.")

    nurse = db.query(Nurse).filter(
        Nurse.id == data.nurse_id
    ).first()

    if not nurse:
        raise HTTPException(404, "간호사 정보를 찾을 수 없습니다.")

    existing = db.query(JobApplication).filter(
        JobApplication.job_id == job_id,
        JobApplication.nurse_id == data.nurse_id
    ).first()

    if existing:
        raise HTTPException(409, "이미 지원한 공고입니다.")

    application = JobApplication(
        job_id=job_id,
        nurse_id=data.nurse_id,
        center_id=job.center_id,
        introduction=data.introduction
    )

    db.add(application)
    db.commit()
    db.refresh(application)

    return {"id": application.id, "status": application.status}


@router.get("/jobs/{job_id}/applications")
def list_applications(job_id: int, db: Session = Depends(get_db)):
    job = db.query(JobPosting).filter(
        JobPosting.id == job_id,
        JobPosting.center_id == DEFAULT_CENTER_ID
    ).first()

    if not job:
        raise HTTPException(404, "구인 공고를 찾을 수 없습니다.")

    applications = db.query(JobApplication).filter(
        JobApplication.job_id == job_id
    ).all()

    return {
        "items": [
            {
                "id": a.id,
                "nurse_id": a.nurse_id,
                "status": a.status,
                "introduction": a.introduction
            } for a in applications
        ],
        "total": len(applications)
    }

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional

from app.services.care_profile import (
    create_care_profile,
    summarize_care_history
)

router = APIRouter(
    prefix="/api/v1/care-profiles",
    tags=["Patient Care Profiles"]
)

# Demo storage only. Production will use PostgreSQL.
PROFILES = {}


class CareProfileInput(BaseModel):
    patient_id: int
    care_level: str
    specialty_requirements: list[str] = []
    mobility_status: Optional[str] = None
    visit_frequency: Optional[str] = None
    care_notes: Optional[str] = None


@router.post("/")
def create_profile(data: CareProfileInput):

    if data.patient_id in PROFILES:
        raise HTTPException(409, "이미 케어 프로파일이 존재합니다.")

    profile = create_care_profile(data.model_dump())
    PROFILES[data.patient_id] = profile

    return {"success": True, "profile": profile}


@router.get("/{patient_id}")
def get_profile(patient_id: int):

    profile = PROFILES.get(patient_id)

    if not profile:
        raise HTTPException(404, "케어 프로파일이 없습니다.")

    return profile


@router.get("/{patient_id}/history")
def get_history(patient_id: int):

    profile = PROFILES.get(patient_id)

    if not profile:
        raise HTTPException(404, "케어 프로파일이 없습니다.")

    return summarize_care_history([])

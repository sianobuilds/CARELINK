from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional

from app.services.matching_engine import (
    PatientRequirements,
    NurseCandidate,
    recommend_nurses,
)

router = APIRouter(
    prefix="/api/v1/matching",
    tags=["Intelligent Nurse Matching"]
)


class PatientInput(BaseModel):
    specialty: str
    location: str
    preferred_time: str
    max_distance_km: float = Field(default=20, gt=0, le=200)
    minimum_experience: int = Field(default=0, ge=0)


class NurseInput(BaseModel):
    id: int
    name: str
    specialties: list[str]
    location: str
    available_times: list[str]
    experience_years: int = Field(ge=0)
    current_workload: int = Field(ge=0)
    max_workload: int = Field(default=20, gt=0)
    active: bool = True
    verified: bool = False
    distance_km: Optional[float] = Field(default=None, ge=0)


class MatchingRequest(BaseModel):
    patient: PatientInput
    candidates: list[NurseInput] = Field(max_length=500)


@router.post("/recommend")
def recommend(request: MatchingRequest):
    if not request.candidates:
        return {
            "success": True,
            "total": 0,
            "eligible_count": 0,
            "recommendations": []
        }

    patient = PatientRequirements(
        specialty=request.patient.specialty,
        location=request.patient.location,
        preferred_time=request.patient.preferred_time,
        max_distance_km=request.patient.max_distance_km,
        minimum_experience=request.patient.minimum_experience
    )

    nurses = []
    distances = {}

    for item in request.candidates:
        nurses.append(
            NurseCandidate(
                id=item.id,
                name=item.name,
                specialties=item.specialties,
                location=item.location,
                available_times=item.available_times,
                experience_years=item.experience_years,
                current_workload=item.current_workload,
                max_workload=item.max_workload,
                active=item.active,
                verified=item.verified
            )
        )

        if item.distance_km is not None:
            distances[item.id] = item.distance_km

    results = recommend_nurses(patient, nurses, distances)

    return {
        "success": True,
        "total": len(results),
        "eligible_count": sum(r.eligible for r in results),
        "recommendations": [
            {
                "nurse_id": r.nurse_id,
                "nurse_name": r.nurse_name,
                "score": r.score,
                "grade": r.grade,
                "eligible": r.eligible,
                "reasons": r.reasons,
                "warnings": r.warnings
            }
            for r in results
        ]
    }


@router.get("/health")
def matching_health():
    return {
        "service": "CARELINK Matching Intelligence",
        "status": "operational",
        "version": "1.0.0"
    }

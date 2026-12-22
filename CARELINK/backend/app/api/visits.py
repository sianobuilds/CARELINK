from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from uuid import uuid4

from app.services.scheduling_engine import (
    check_conflict,
    recommend_schedule
)

router = APIRouter(
    prefix="/api/v1/visits",
    tags=["Visit Operations"]
)

# Demo storage only. Production will use PostgreSQL.
VISITS = []


class VisitCreate(BaseModel):
    patient_id: int
    nurse_id: int
    start: datetime
    duration_minutes: int = Field(default=60, gt=0, le=480)
    center_id: int = 1


class VisitUpdate(BaseModel):
    status: str
    notes: Optional[str] = None
    vital_signs: Optional[dict] = None


@router.get("/")
def list_visits(center_id: int = 1):
    return {
        "total": len([v for v in VISITS if v["center_id"] == center_id]),
        "items": [v for v in VISITS if v["center_id"] == center_id]
    }


@router.post("/check-availability")
def availability(data: VisitCreate):

    start = data.start
    end = start.replace() + __import__("datetime").timedelta(
        minutes=data.duration_minutes
    )

    schedules = [
        {
            "id": v["id"],
            "nurse_id": v["nurse_id"],
            "start": v["start"],
            "end": v["end"],
            "status": v["status"]
        }
        for v in VISITS
    ]

    conflicts = check_conflict(
        data.nurse_id,
        start.isoformat(),
        end.isoformat(),
        schedules
    )

    return {
        "available": not conflicts,
        "conflicts": conflicts,
        "proposed_start": start.isoformat(),
        "proposed_end": end.isoformat()
    }


@router.post("/")
def create_visit(data: VisitCreate):

    start = data.start
    end = start + __import__("datetime").timedelta(
        minutes=data.duration_minutes
    )

    schedules = [
        {
            "id": v["id"],
            "nurse_id": v["nurse_id"],
            "start": v["start"],
            "end": v["end"],
            "status": v["status"]
        }
        for v in VISITS
    ]

    conflicts = check_conflict(
        data.nurse_id,
        start.isoformat(),
        end.isoformat(),
        schedules
    )

    if conflicts:
        raise HTTPException(
            status_code=409,
            detail={
                "message": "간호사 방문 일정이 중복됩니다.",
                "conflicts": conflicts
            }
        )

    visit = {
        "id": str(uuid4()),
        "center_id": data.center_id,
        "patient_id": data.patient_id,
        "nurse_id": data.nurse_id,
        "start": start.isoformat(),
        "end": end.isoformat(),
        "status": "scheduled",
        "notes": None,
        "created_at": datetime.utcnow().isoformat()
    }

    VISITS.append(visit)

    return {"success": True, "visit": visit}


@router.patch("/{visit_id}/status")
def update_visit(visit_id: str, data: VisitUpdate):

    allowed = [
        "scheduled",
        "in_progress",
        "completed",
        "cancelled"
    ]

    if data.status not in allowed:
        raise HTTPException(400, "지원하지 않는 방문 상태입니다.")

    visit = next(
        (v for v in VISITS if v["id"] == visit_id),
        None
    )

    if not visit:
        raise HTTPException(404, "방문 기록을 찾을 수 없습니다.")

    visit["status"] = data.status

    if data.notes is not None:
        visit["notes"] = data.notes

    if data.vital_signs is not None:
        visit["vital_signs"] = data.vital_signs

    visit["updated_at"] = datetime.utcnow().isoformat()

    return {"success": True, "visit": visit}


@router.get("/statistics/summary")
def visit_statistics(center_id: int = 1):

    items = [v for v in VISITS if v["center_id"] == center_id]

    return {
        "total": len(items),
        "scheduled": sum(v["status"] == "scheduled" for v in items),
        "in_progress": sum(v["status"] == "in_progress" for v in items),
        "completed": sum(v["status"] == "completed" for v in items),
        "cancelled": sum(v["status"] == "cancelled" for v in items)
    }

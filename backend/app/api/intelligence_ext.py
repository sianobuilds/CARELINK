from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.services.carelink_store import (
    get_db, PatientRecord, NurseRecord, VisitRecord
)
from app.models.intelligence_ext import (
    MatchingAnalysis, OperationsAlert
)
from app.services.intelligence_engine import (
    recommend_nurses,
    detect_schedule_conflicts,
    analyze_operations
)
from app.api.security_ext import current_account, require_roles

router = APIRouter(
    prefix="/api/v2/intelligence",
    tags=["AI Matching & Operations"]
)


@router.get("/matching/{patient_id}")
def match_patient(
    patient_id: int,
    account=Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db)
):
    patient = db.query(PatientRecord).filter_by(
        id=patient_id,
        center_id=account.center_id
    ).first()

    if not patient:
        raise HTTPException(404, "환자를 찾을 수 없습니다.")

    nurses = db.query(NurseRecord).filter_by(
        center_id=account.center_id
    ).all()

    results = recommend_nurses(patient, nurses)

    for result in results:
        row = MatchingAnalysis(
            center_id=account.center_id,
            patient_id=patient_id,
            nurse_id=result["nurse_id"],
            total_score=result["total_score"],
            specialty_score=result["specialty_score"],
            location_score=result["location_score"],
            experience_score=result["experience_score"],
            availability_score=result["availability_score"],
            explanation="; ".join(result["warnings"])
        )
        db.add(row)

    db.commit()

    return {
        "patient_id": patient_id,
        "candidate_count": len(results),
        "eligible_count": sum(x["eligible"] for x in results),
        "ranking": results,
        "notice": "추천 점수는 의사결정을 보조하며 자격 적합성이나 실제 배정 가능성을 보증하지 않습니다."
    }


@router.get("/schedule/conflicts")
def schedule_conflicts(
    account=Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db)
):
    visits = db.query(VisitRecord).filter_by(
        center_id=account.center_id
    ).all()

    return {
        "total_visits": len(visits),
        "conflict_count": len(detect_schedule_conflicts(visits)),
        "conflicts": detect_schedule_conflicts(visits)
    }


@router.get("/operations/alerts")
def operation_alerts(
    account=Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db)
):
    visits = db.query(VisitRecord).filter_by(
        center_id=account.center_id
    ).all()

    conflicts = detect_schedule_conflicts(visits)
    alerts = analyze_operations(visits)

    for conflict in conflicts:
        alerts.append(conflict)

    for alert in alerts:
        exists = db.query(OperationsAlert).filter_by(
            center_id=account.center_id,
            visit_id=alert["visit_id"],
            alert_type=alert["type"],
            status="open"
        ).first()

        if not exists:
            db.add(OperationsAlert(
                center_id=account.center_id,
                visit_id=alert["visit_id"],
                alert_type=alert["type"],
                severity=alert["severity"],
                message=alert["message"]
            ))

    db.commit()

    return {
        "total_alerts": len(alerts),
        "critical": sum(x["severity"] == "critical" for x in alerts),
        "warnings": sum(x["severity"] == "warning" for x in alerts),
        "alerts": alerts
    }


@router.patch("/operations/alerts/{alert_id}/resolve")
def resolve_alert(
    alert_id: int,
    account=Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db)
):
    alert = db.query(OperationsAlert).filter_by(
        id=alert_id,
        center_id=account.center_id
    ).first()

    if not alert:
        raise HTTPException(404, "알림을 찾을 수 없습니다.")

    alert.status = "resolved"
    db.commit()

    return {"success": True, "status": "resolved"}


@router.get("/matching/history")
def matching_history(
    account=Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db)
):
    rows = db.query(MatchingAnalysis).filter_by(
        center_id=account.center_id
    ).order_by(MatchingAnalysis.created_at.desc()).limit(100).all()

    return [{
        "id": x.id,
        "patient_id": x.patient_id,
        "nurse_id": x.nurse_id,
        "total_score": x.total_score,
        "specialty_score": x.specialty_score,
        "location_score": x.location_score,
        "experience_score": x.experience_score,
        "created_at": x.created_at.isoformat()
    } for x in rows]

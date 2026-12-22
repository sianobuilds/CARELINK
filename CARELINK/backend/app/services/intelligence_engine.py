from datetime import datetime, timedelta
from difflib import SequenceMatcher

def value(obj, *names, default=None):
    for name in names:
        result = getattr(obj, name, None)
        if result is not None:
            return result
    return default

def similarity(a, b):
    if not a or not b:
        return 0.0
    a, b = str(a).strip().lower(), str(b).strip().lower()
    if a == b:
        return 1.0
    if a in b or b in a:
        return 0.85
    return SequenceMatcher(None, a, b).ratio()

def recommend_nurses(patient, nurses):
    specialty = value(
        patient, "specialty", "required_specialty",
        "condition", default=""
    )
    area = value(patient, "area", "location", "address", default="")

    results = []

    for nurse in nurses:
        nurse_specialty = value(
            nurse, "specialty", "specialties",
            "expertise", "specialty_area", default=""
        )
        nurse_area = value(
            nurse, "location", "area", "address", default=""
        )

        years = int(value(
            nurse, "experience_years", "career_years", default=0
        ) or 0)

        verified = bool(value(
            nurse, "verified", "is_verified", default=False
        ))

        active = value(nurse, "active", "is_active", default=True)
        workload = int(value(
            nurse, "current_workload", "workload", default=0
        ) or 0)

        specialty_score = similarity(specialty, nurse_specialty) * 100
        location_score = similarity(area, nurse_area) * 100

        experience_score = min(years / 10, 1) * 100

        available = value(
            nurse, "available_times", "availability", default=[]
        )
        availability_score = 75 if available else 30

        workload_score = max(0, 100 - workload * 10)

        total = (
            specialty_score * 0.35 +
            location_score * 0.20 +
            experience_score * 0.15 +
            availability_score * 0.15 +
            workload_score * 0.15
        )

        warnings = []

        if not verified:
            warnings.append("자격 검증 미완료")

        if not active:
            warnings.append("비활성 간호사")

        if specialty_score < 50:
            warnings.append("전문 분야 확인 필요")

        if not area:
            warnings.append("환자 거주지역 정보 부족")

        results.append({
            "nurse_id": nurse.id,
            "name": value(nurse, "name", default=f"간호사 #{nurse.id}"),
            "specialty": str(nurse_specialty),
            "experience_years": years,
            "verified": verified,
            "eligible": bool(verified and active),
            "total_score": round(total, 1),
            "specialty_score": round(specialty_score, 1),
            "location_score": round(location_score, 1),
            "experience_score": round(experience_score, 1),
            "availability_score": round(availability_score, 1),
            "workload_score": round(workload_score, 1),
            "warnings": warnings
        })

    return sorted(
        results,
        key=lambda x: (x["eligible"], x["total_score"]),
        reverse=True
    )


def detect_schedule_conflicts(visits):
    conflicts = []

    ordered = sorted(
        visits,
        key=lambda x: str(value(x, "start_at", default=""))
    )

    for i, first in enumerate(ordered):
        first_start = value(first, "start_at")
        first_end = value(first, "end_at")

        if not first_start or not first_end:
            continue

        for second in ordered[i+1:]:
            second_start = value(second, "start_at")
            second_end = value(second, "end_at")

            if not second_start or not second_end:
                continue

            if first.nurse_id != second.nurse_id:
                continue

            if first.id == second.id:
                continue

            if first_start < second_end and second_start < first_end:
                conflicts.append({
                    "visit_id": first.id,
                    "conflicting_visit_id": second.id,
                    "nurse_id": first.nurse_id,
                    "type": "overlapping_schedule",
                    "severity": "critical",
                    "message": f"방문 #{first.id}과 #{second.id}의 일정이 중복됩니다."
                })

    return conflicts


def analyze_operations(visits):
    alerts = []
    now = datetime.utcnow()

    for visit in visits:
        status = str(value(visit, "status", default=""))
        start = value(visit, "start_at")
        end = value(visit, "end_at")

        if status in ["cancelled", "canceled", "취소"]:
            continue

        if status not in ["completed", "완료", "cancelled"]:
            if start and start < now - timedelta(hours=1):
                alerts.append({
                    "visit_id": visit.id,
                    "type": "delayed_visit",
                    "severity": "warning",
                    "message": "예정 시간이 1시간 이상 지났으나 완료 처리되지 않았습니다."
                })

        if status in ["completed", "완료"]:
            if not end:
                alerts.append({
                    "visit_id": visit.id,
                    "type": "missing_end_time",
                    "severity": "warning",
                    "message": "방문 종료 시간이 기록되지 않았습니다."
                })

    return alerts

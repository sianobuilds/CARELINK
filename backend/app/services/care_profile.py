from datetime import datetime


def create_care_profile(data: dict) -> dict:
    required = ["patient_id", "care_level"]

    for field in required:
        if data.get(field) is None:
            raise ValueError(f"{field} 항목이 필요합니다.")

    return {
        "patient_id": data["patient_id"],
        "care_level": data["care_level"],
        "specialty_requirements": data.get(
            "specialty_requirements", []
        ),
        "mobility_status": data.get("mobility_status"),
        "visit_frequency": data.get("visit_frequency"),
        "care_notes": data.get("care_notes"),
        "created_at": datetime.utcnow().isoformat()
    }


def summarize_care_history(records: list[dict]) -> dict:
    completed = [
        r for r in records
        if r.get("status") == "completed"
    ]

    pending = [
        r for r in records
        if r.get("status") == "pending"
    ]

    return {
        "total_visits": len(records),
        "completed_visits": len(completed),
        "pending_visits": len(pending),
        "completion_rate": round(
            len(completed) / len(records) * 100, 2
        ) if records else 0
    }

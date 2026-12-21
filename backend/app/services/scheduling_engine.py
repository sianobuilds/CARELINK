from datetime import datetime, timedelta
from typing import Optional


def parse_time(value: str) -> datetime:
    return datetime.fromisoformat(value)


def check_conflict(
    nurse_id: int,
    start: str,
    end: str,
    schedules: list[dict],
    exclude_id: Optional[int] = None
) -> list[dict]:

    start_dt = parse_time(start)
    end_dt = parse_time(end)

    if end_dt <= start_dt:
        raise ValueError("종료 시간은 시작 시간 이후여야 합니다.")

    conflicts = []

    for item in schedules:
        if item.get("status") in ["cancelled", "rejected"]:
            continue

        if item.get("id") == exclude_id:
            continue

        if item["nurse_id"] != nurse_id:
            continue

        existing_start = parse_time(item["start"])
        existing_end = parse_time(item["end"])

        if start_dt < existing_end and end_dt > existing_start:
            conflicts.append(item)

    return conflicts


def recommend_schedule(
    nurse_id: int,
    start: str,
    duration_minutes: int,
    schedules: list[dict]
):
    start_dt = parse_time(start)
    end_dt = start_dt + timedelta(minutes=duration_minutes)

    conflicts = check_conflict(
        nurse_id,
        start_dt.isoformat(),
        end_dt.isoformat(),
        schedules
    )

    return {
        "available": len(conflicts) == 0,
        "start": start_dt.isoformat(),
        "end": end_dt.isoformat(),
        "conflicts": conflicts
    }

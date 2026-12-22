from dataclasses import dataclass, field
from typing import Optional


WEIGHTS = {
    "specialty": 30,
    "distance": 20,
    "availability": 20,
    "experience": 20,
    "workload": 10,
}


@dataclass
class PatientRequirements:
    specialty: str
    location: str
    preferred_time: str
    max_distance_km: float = 20
    minimum_experience: int = 0


@dataclass
class NurseCandidate:
    id: int
    name: str
    specialties: list[str]
    location: str
    available_times: list[str]
    experience_years: int
    current_workload: int
    max_workload: int = 20
    active: bool = True
    verified: bool = True


@dataclass
class MatchResult:
    nurse_id: int
    nurse_name: str
    score: float
    grade: str
    eligible: bool
    reasons: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)


def calculate_score(
    patient: PatientRequirements,
    nurse: NurseCandidate,
    distance_km: Optional[float] = None,
) -> MatchResult:

    scores = {}
    reasons = []
    warnings = []

    # 1. 전문 분야 적합성 (30)
    if patient.specialty in nurse.specialties:
        scores["specialty"] = 30
        reasons.append("전문 분야 일치")
    else:
        scores["specialty"] = 0
        warnings.append("요청 전문 분야 불일치")

    # 2. 이동 거리 (20)
    if distance_km is None:
        scores["distance"] = 0
        warnings.append("이동 거리 확인 필요")
    elif distance_km <= patient.max_distance_km:
        scores["distance"] = max(
            0, 20 * (1 - distance_km / (patient.max_distance_km * 1.5))
        )
        reasons.append(f"이동 거리 {distance_km:.1f}km")
    else:
        scores["distance"] = 0
        warnings.append("허용 이동 거리 초과")

    # 3. 근무 가능 시간 (20)
    if patient.preferred_time in nurse.available_times:
        scores["availability"] = 20
        reasons.append("희망 방문 시간 가능")
    else:
        scores["availability"] = 0
        warnings.append("희망 시간대 근무 불가")

    # 4. 경력 (20)
    if patient.minimum_experience <= 0:
        scores["experience"] = min(
            nurse.experience_years / 10, 1
        ) * 20
    elif nurse.experience_years >= patient.minimum_experience:
        scores["experience"] = 20
    else:
        scores["experience"] = (
            nurse.experience_years /
            patient.minimum_experience
        ) * 20

    # 5. 현재 업무량 (10)
    if nurse.max_workload > 0:
        utilization = nurse.current_workload / nurse.max_workload
        scores["workload"] = max(0, (1 - utilization) * 10)
    else:
        scores["workload"] = 0

    total = round(sum(scores.values()), 2)

    # 필수 자격 및 운영 조건
    eligible = (
        nurse.active
        and nurse.verified
        and patient.specialty in nurse.specialties
        and patient.preferred_time in nurse.available_times
        and distance_km is not None
        and distance_km <= patient.max_distance_km
        and nurse.current_workload < nurse.max_workload
    )

    grade = (
        "S" if total >= 90 else
        "A" if total >= 80 else
        "B" if total >= 70 else
        "C" if total >= 60 else "D"
    )

    if not nurse.active:
        warnings.append("비활성 간호사")
    if not nurse.verified:
        warnings.append("자격 검증 미완료")
    if nurse.current_workload >= nurse.max_workload:
        warnings.append("업무 수용 한도 도달")

    return MatchResult(
        nurse_id=nurse.id,
        nurse_name=nurse.name,
        score=total,
        grade=grade,
        eligible=eligible,
        reasons=reasons,
        warnings=warnings,
    )


def recommend_nurses(
    patient: PatientRequirements,
    candidates: list[NurseCandidate],
    distances: dict[int, float],
) -> list[MatchResult]:

    results = [
        calculate_score(
            patient,
            nurse,
            distances.get(nurse.id)
        )
        for nurse in candidates
    ]

    return sorted(
        results,
        key=lambda x: (x.eligible, x.score),
        reverse=True
    )

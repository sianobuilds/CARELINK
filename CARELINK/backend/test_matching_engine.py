import unittest

from app.services.matching_engine import (
    PatientRequirements,
    NurseCandidate,
    recommend_nurses,
)


class MatchingEngineTest(unittest.TestCase):

    def test_best_candidate_ranked_first(self):
        patient = PatientRequirements(
            specialty="재활 간호",
            location="광주 남구",
            preferred_time="09:00",
            minimum_experience=5,
        )

        candidates = [
            NurseCandidate(
                id=1,
                name="정수진",
                specialties=["재활 간호"],
                location="광주 남구",
                available_times=["09:00"],
                experience_years=12,
                current_workload=5,
            ),
            NurseCandidate(
                id=2,
                name="김현아",
                specialties=["만성질환 관리"],
                location="광주 서구",
                available_times=["14:00"],
                experience_years=9,
                current_workload=18,
            ),
        ]

        results = recommend_nurses(
            patient,
            candidates,
            {1: 2.0, 2: 15.0},
        )

        self.assertEqual(results[0].nurse_id, 1)
        self.assertTrue(results[0].eligible)
        self.assertFalse(results[1].eligible)

    def test_unverified_nurse_not_eligible(self):
        patient = PatientRequirements(
            specialty="재활 간호",
            location="광주 남구",
            preferred_time="09:00",
        )

        nurse = NurseCandidate(
            id=3,
            name="박은정",
            specialties=["재활 간호"],
            location="광주 남구",
            available_times=["09:00"],
            experience_years=10,
            current_workload=3,
            verified=False,
        )

        results = recommend_nurses(
            patient, [nurse], {3: 2.0}
        )

        self.assertFalse(results[0].eligible)
        self.assertIn("자격 검증 미완료", results[0].warnings)


if __name__ == "__main__":
    unittest.main()

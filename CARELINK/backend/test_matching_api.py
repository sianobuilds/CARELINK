from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_matching_health():
    response = client.get("/api/v1/matching/health")
    assert response.status_code == 200
    assert response.json()["status"] == "operational"


def test_matching_recommend():
    payload = {
        "patient": {
            "specialty": "재활 간호",
            "location": "광주 남구",
            "preferred_time": "09:00",
            "max_distance_km": 20,
            "minimum_experience": 5
        },
        "candidates": [
            {
                "id": 1,
                "name": "정수진",
                "specialties": ["재활 간호"],
                "location": "광주 남구",
                "available_times": ["09:00"],
                "experience_years": 12,
                "current_workload": 5,
                "max_workload": 20,
                "active": True,
                "verified": True,
                "distance_km": 2
            },
            {
                "id": 2,
                "name": "김현아",
                "specialties": ["만성질환 관리"],
                "location": "광주 서구",
                "available_times": ["14:00"],
                "experience_years": 9,
                "current_workload": 18,
                "max_workload": 20,
                "active": True,
                "verified": True,
                "distance_km": 15
            }
        ]
    }

    response = client.post(
        "/api/v1/matching/recommend",
        json=payload
    )

    assert response.status_code == 200
    result = response.json()

    assert result["total"] == 2
    assert result["eligible_count"] == 1
    assert result["recommendations"][0]["nurse_id"] == 1
    assert result["recommendations"][0]["eligible"] is True

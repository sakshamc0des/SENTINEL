import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
os.environ.setdefault("ML_SERVICE_SECRET", "test-secret")

from fastapi.testclient import TestClient
from api import app

client = TestClient(app)

payload = {"Time": 1, "Amount": 100, **{f"V{i}": 0 for i in range(1, 29)}}

def test_ml_health():
    assert client.get("/ready").status_code == 200


def test_ml_requires_secret():
    assert client.post("/predict", json=payload).status_code == 401


def test_ml_accepts_valid_payload_with_secret():
    response = client.post("/predict", json=payload, headers={"x-ml-secret": "test-secret"})
    assert response.status_code == 200
    probability = response.json()["fraud_probability"]
    assert 0 <= probability <= 1


def test_ml_distinguishes_fraud_like_feature_profile():
    fraud_like_payload = {
        **payload,
        "Amount": 18000,
        "V14": -6.185,
        "V10": -4.321,
        "V4": 3.89,
        "V12": -5.021,
        "V17": -6.147,
        "V3": -4.63,
        "V11": 3.193,
        "V16": -3.892,
    }
    normal_response = client.post("/predict", json=payload, headers={"x-ml-secret": "test-secret"})
    fraud_response = client.post("/predict", json=fraud_like_payload, headers={"x-ml-secret": "test-secret"})

    assert normal_response.status_code == 200
    assert fraud_response.status_code == 200
    assert fraud_response.json()["fraud_probability"] > normal_response.json()["fraud_probability"]
    assert fraud_response.json()["fraud_probability"] >= 0.5

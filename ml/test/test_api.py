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

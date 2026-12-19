import os
import joblib
import numpy as np
import pandas as pd
from pathlib import Path
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, ConfigDict, Field, field_validator

app = FastAPI()

# Load the trained model once, when the server starts
model_path = Path(__file__).with_name("fraud_model.pkl")
model = joblib.load(model_path)


class Transaction(BaseModel):
    model_config = ConfigDict(extra="forbid")

    Time: float
    V1: float
    V2: float
    V3: float
    V4: float
    V5: float
    V6: float
    V7: float
    V8: float
    V9: float
    V10: float
    V11: float
    V12: float
    V13: float
    V14: float
    V15: float
    V16: float
    V17: float
    V18: float
    V19: float
    V20: float
    V21: float
    V22: float
    V23: float
    V24: float
    V25: float
    V26: float
    V27: float
    V28: float
    Amount: float = Field(ge=0)

    @field_validator("*")
    @classmethod
    def finite_values(cls, value):
        if isinstance(value, float) and not np.isfinite(value):
            raise ValueError("values must be finite")
        return value


@app.get("/")
def health_check():
    return {"status": "Fraud ML service is running.", "model_version": os.getenv("MODEL_VERSION", "v1-random-forest")}


@app.get("/ready")
def readiness():
    return {"status": "ready", "model_loaded": model is not None}


@app.post("/predict")
def predict(transaction: Transaction, x_ml_secret: str = Header(default="")):
    configured_secret = os.getenv("ML_SERVICE_SECRET", "")
    if not configured_secret or x_ml_secret != configured_secret:
        raise HTTPException(status_code=401, detail="Valid ML shared secret required")
    feature_names = ["Time", *[f"V{i}" for i in range(1, 29)], "Amount"]
    feature_values = [
        transaction.Time, transaction.V1, transaction.V2, transaction.V3,
        transaction.V4, transaction.V5, transaction.V6, transaction.V7,
        transaction.V8, transaction.V9, transaction.V10, transaction.V11,
        transaction.V12, transaction.V13, transaction.V14, transaction.V15,
        transaction.V16, transaction.V17, transaction.V18, transaction.V19,
        transaction.V20, transaction.V21, transaction.V22, transaction.V23,
        transaction.V24, transaction.V25, transaction.V26, transaction.V27,
        transaction.V28, transaction.Amount,
    ]
    data = pd.DataFrame([feature_values], columns=feature_names)

    probability = float(model.predict_proba(data)[0][1])
    if not np.isfinite(probability) or probability < 0 or probability > 1:
        raise HTTPException(status_code=502, detail="Model returned an invalid probability")

    return {"fraud_probability": probability, "model_version": os.getenv("MODEL_VERSION", "v1-random-forest")}
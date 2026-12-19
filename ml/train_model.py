import json
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    roc_auc_score,
    average_precision_score,
    precision_score,
    recall_score,
    f1_score,
    brier_score_loss,
)

# Load the dataset
df = pd.read_csv("creditcard.csv")

# Separate features (X) from the label (y)
X = df.drop("Class", axis=1)
y = df["Class"]

# Split into training and testing sets
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

print("Training rows:", len(X_train))
print("Testing rows:", len(X_test))
print("Fraud cases in training:", y_train.sum())
print("Fraud cases in testing:", y_test.sum())

# --- Isolation Forest ---
# contamination = expected proportion of anomalies in the data
model = IsolationForest(contamination=0.0017, random_state=42)
model.fit(X_train)

print("Model trained.")
predictions = model.predict(X_test)
scores = model.decision_function(X_test)

print("Sample predictions:", predictions[:10])
print("Sample anomaly scores:", scores[:10])

# Isolation Forest outputs -1 (anomaly) / 1 (normal)
# Convert to match your real labels: 1 (fraud) / 0 (normal)
predictions_converted = [1 if p == -1 else 0 for p in predictions]

print("Confusion Matrix:")
print(confusion_matrix(y_test, predictions_converted))

print("\nClassification Report:")
print(classification_report(y_test, predictions_converted))

# --- Random Forest ---
rf_model = RandomForestClassifier(random_state=42, class_weight="balanced")
rf_model.fit(X_train, y_train)  # notice: WITH y_train this time — it's supervised

rf_predictions = rf_model.predict(X_test)

print("\n--- Random Forest Results ---")
print(confusion_matrix(y_test, rf_predictions))
print(classification_report(y_test, rf_predictions))

joblib.dump(rf_model, "fraud_model.pkl")
print("Model saved to fraud_model.pkl")

# Get probability scores instead of just 0/1 predictions
rf_probabilities = rf_model.predict_proba(X_test)[:, 1]  # probability of being class 1 (fraud)

roc_auc = roc_auc_score(y_test, rf_probabilities)
pr_auc = average_precision_score(y_test, rf_probabilities)

print("\n--- Random Forest: Threshold-independent metrics ---")
print("ROC-AUC:", roc_auc)
print("PR-AUC:", pr_auc)

confusion = confusion_matrix(y_test, rf_predictions)
metrics = {
    "model_version": "v1-random-forest",
    "precision": float(precision_score(y_test, rf_predictions)),
    "recall": float(recall_score(y_test, rf_predictions)),
    "f1": float(f1_score(y_test, rf_predictions)),
    "roc_auc": float(roc_auc),
    "pr_auc": float(pr_auc),
    "brier_score": float(brier_score_loss(y_test, rf_probabilities)),
    "false_positive_rate": float(confusion[0, 1] / confusion[0].sum()),
    "test_rows": int(len(y_test)),
    "test_fraud_rows": int(y_test.sum()),
}
with open("model_metrics.json", "w", encoding="utf-8") as file:
    json.dump(metrics, file, indent=2)
print("Metrics saved to model_metrics.json")
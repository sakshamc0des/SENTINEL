# AI-Powered Real-Time Financial Fraud Detection System

An AI-powered, real-time financial fraud detection and risk monitoring platform that combines machine-learning-based fraud prediction with rule-based behavioral analysis, generates explainable risk scores, raises real-time alerts, and provides a dashboard for security analysts to investigate suspicious activity.

## Core Idea

Fraud detection here works through two complementary approaches, used together rather than in isolation:

- **Rules** — explicit, human-written logic (e.g. "if a card is used in Delhi and then in New York five minutes later, that's physically impossible — flag it"). Fast and explainable, but can miss subtle patterns.
- **Machine Learning** — a model trained on historical transaction data that learns subtler statistical patterns a human wouldn't think to write a rule for. More powerful, but harder to explain on its own.

Combining both gives explainability *and* statistical strength, matching how real-world fraud systems are typically built.

## Architecture

```
Transaction Generator (simulates live traffic)
        ↓ HTTP POST
Node.js / Express Backend (port 4000)
        ↓                              ↓
   Rule Engine                Python FastAPI ML Service (port 8000)
   (pure JS logic)                     ↓
        ↓                    Trained Random Forest model (fraud_model.pkl)
        ↓                              ↓
   Rule Score (0–115)  ←——  ML Probability (0–1)
        ↓
   Combined Final Risk Score
   (0.7 × ML probability + 0.3 × normalized rule score)
        ↓
   Saved to MongoDB Atlas
        ↓
   Broadcast live via Socket.IO
        ↓
   React Dashboard (Overview / Live Feed / Alerts)
```

Two backend services run independently and communicate over HTTP:
- **Node/Express** — handles web traffic, database access, the rule engine, and real-time broadcasting.
- **Python/FastAPI** — a small, separate microservice whose only job is to load the trained ML model and return a fraud probability when asked.

This mirrors real-world architecture: the ML workload is isolated in Python (since JavaScript isn't well-suited for ML) and exposed as an internal API the main backend calls, the same way a company might call any third-party service.

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React + Vite + Tailwind CSS | Component-based UI, fast dev server, utility-first styling for a dense data-monitoring look |
| Real-time updates | Socket.IO | Persistent connection so the dashboard updates instantly without polling |
| Charts | Recharts | Simple React-native charting library for the Overview volume chart |
| Backend API | Node.js + Express | Fast to build REST APIs, matches the JS skillset already used on the frontend |
| Database | MongoDB (via Mongoose), hosted on MongoDB Atlas | Schema-flexible document store, natural fit for transaction objects, free cloud hosting |
| ML language | Python | The standard language for data science — Pandas, scikit-learn, and the wider ML ecosystem are far more mature here than in JavaScript |
| Data handling | Pandas | Loads and manipulates the training dataset (284,807 rows) |
| ML models | scikit-learn (`IsolationForest`, `RandomForestClassifier`) | Classical ML, appropriate for a tabular, moderately sized dataset |
| ML serving | FastAPI + Uvicorn | Lightweight framework purpose-built for serving models, auto-generates Swagger UI docs |
| Model persistence | joblib | Saves the trained model to a `.pkl` file so it's trained once and reused |

## Dataset

- **Source:** [Credit Card Fraud Detection dataset (Kaggle)](https://www.kaggle.com/), originally released by researchers at Université Libre de Bruxelles (ULB) — a widely used benchmark for this problem.
- **Size:** 284,807 real, anonymized European credit card transactions from 2013.
- **Features:** `Time`, `Amount`, and `V1`–`V28` (28 numerical features from PCA anonymization — their real meaning is intentionally hidden to protect sensitive financial data).
- **Label:** `Class` — 0 for normal, 1 for fraud.

**Class imbalance:** 284,315 normal vs. only 492 fraud transactions (0.17% fraud). A naive "always predict not-fraud" model would score 99.83% accuracy while catching zero fraud — which is why accuracy alone is never used to judge this model. Precision, recall, F1-score, ROC-AUC, and PR-AUC are used instead, since they remain meaningful under severe class imbalance.

## Model Training & Evaluation

Two models were trained and compared on the same 80/20 train/test split (`random_state=42`):

**Isolation Forest** (unsupervised) — doesn't use labels during training, only learns what "normal" looks like and flags outliers. Represents the case where labeled fraud examples are scarce.
- Precision: 0.33 | Recall: 0.34 | F1: 0.33

**Random Forest Classifier** (supervised, `class_weight="balanced"`) — trained directly on labeled examples.
- Precision: 0.96 | Recall: 0.80 | F1: 0.87
- ROC-AUC: 0.962 | PR-AUC: 0.877
- Confusion matrix: 3 false positives, 20 false negatives, 78/98 fraud cases correctly caught

**Random Forest was selected as the production model.** It significantly outperformed Isolation Forest on every metric — expected, since labeled fraud examples were available and a supervised model can learn directly from confirmed fraud patterns. Isolation Forest's results are kept as documented comparison evidence rather than discarded, showing more than one approach was tested before selecting one.

Transaction probabilities are returned by the trained Random Forest's `predict_proba`; they are not generated from the risk rules or hardcoded. Demo transaction inputs are synthetic, so their outputs are genuine model predictions for simulated features, not calibrated real-world fraud likelihoods. If the ML service is unavailable, the stored ML probability is `null` and the transaction is scored using rules only rather than reporting a fabricated 0%.

## Rule Engine (Explainability Layer)

Four independent rules, each returning `{ flagged: true/false, reason: "..." }`:

1. **Impossible travel** (weight 50) — uses the haversine formula to calculate real-world distance between a user's previous and current transaction location, divides by elapsed time to get implied speed, and flags anything exceeding ~900 km/h (roughly commercial airline speed).
2. **Unusual amount** (weight 25) — calculates a z-score `(amount − user's average) / user's standard deviation`; flags anything beyond 3 standard deviations.
3. **New device** (weight 20) — flags a transaction if its device ID has never been seen before for that user.
4. **Rapid transactions** (weight 20) — flags if a user has more than 3 transactions within a 5-minute window.

All 4 rules run on every transaction; triggered rules' weights are summed into a `ruleScore` (max 115), alongside a list of human-readable `reasons`.

**Combined final risk score:**

```
normalizedRuleScore = ruleScore / 115
finalRiskScore = 0.7 × mlProbability + 0.3 × normalizedRuleScore
```

This weighting favors the more rigorously validated ML model while still giving the explicit rules meaningful influence — an explicit, tunable design decision, not a fixed "correct" formula.

## Real-Time System

- `backend/generator.js` simulates live traffic with synthetic transactions across 5 cities, recurring fake users, rotating known/unknown devices, and ~15% suspicious events. Opening the authenticated dashboard automatically starts a continuous stream and leaving the dashboard stops it; authenticated backend endpoints can also start and stop it explicitly. The stream is labelled synthetic, and each event goes through the normal rules/ML pipeline and Socket.IO feed. The standalone script can be run manually with `INGESTION_API_KEY`.
- Every transaction is processed through the full pipeline: rule engine → ML service call → combined score → saved to MongoDB → broadcast live via Socket.IO to every connected dashboard.
- Transaction history is capped at the newest 200 records per organization; older transaction documents are removed on ingestion and when the backend starts. Audit logs are retained independently. The Overview's amount-at-risk total is calculated from flagged transactions among those latest 200 records.
- Socket.IO pushes update the chart and Live Feed; Overview summary values refresh every 15 seconds.

## Vercel frontend deployment

The Vercel frontend uses same-origin API and Socket.IO URLs so authentication cookies are not blocked as third-party cookies. `Frontend/vercel.json` proxies backend routes to `https://sentinel-backend-28t1.onrender.com`; update that upstream if the Render backend URL changes. In production, `VITE_API_URL` and `VITE_SOCKET_URL` are intentionally ignored. Local development can still set them to connect to a local or alternate backend.

## Dashboard Modules

- **Overview** — recent transaction totals (up to 200 retained records), flagged and blocked counts, amount at risk for the latest 200 records, and a live, rolling 10-minute volume/risk chart.
- **Live Feed** — a real-time table of every transaction as it arrives, color-coded by risk level (green/amber/red).
- **Alerts** — only transactions above the medium-risk threshold, each showing the exact list of reasons it was flagged (e.g. "7192km travel in 0.1 minutes (implied speed 5,820,618 km/h)", "Amount is 4.9 standard deviations above user's average").

## Project Structure

```
Froud detection/
├── Frontend/                      # React dashboard
│   └── src/components/            # Overview.jsx, LiveFeed.jsx, Alerts.jsx, Sidebar.jsx
├── backend/
│   ├── server.js                  # Entry point — Express, HTTP server, Socket.IO, MongoDB
│   ├── models/Transaction.js      # Mongoose schema
│   ├── routes/transactions.js     # Core API route: rules → ML call → combine → save → broadcast
│   ├── rules/rules.js             # 4 rule functions, haversine formula, score combination
│   ├── services/mlService.js      # HTTP call from Node to the FastAPI ML service
│   ├── socket.js                  # Socket.IO server instance
│   └── generator.js               # Simulated live transaction traffic
└── ml/
    ├── train_model.py             # Loads dataset, trains/evaluates both models, saves fraud_model.pkl
    └── api.py                     # FastAPI service exposing a /predict endpoint
```

## Getting Started

### Backend
```bash
cd backend
npm install
npm start
```

### Frontend
```bash
cd Frontend
npm install
npm run dev
```

### ML Service
```bash
cd ml
pip install -r requirements.txt
python api.py
```

### Environment Variables

For local development, copy `.env.example` to `backend/.env` and set `MONGO_URI`, a 32+ character `JWT_SECRET`, `INGESTION_API_KEY`, and `ML_SERVICE_SECRET`. Keep real credentials out of Git. The same variables must be configured in the hosting provider's secret settings for deployment.

## Honest Limitations

- This is a research/academic prototype and the free hosting plan is for demos/staging, not a production banking system.
- The ML model uses anonymized Kaggle `V1`–`V28` PCA features. Generated demo events sample benchmark-shaped feature rows; these are not feature transformations validated for real payment traffic, and model probabilities are not calibrated for production use.
- Threshold values (900 km/h, 3 standard deviations, the 0.7/0.3 blend weights) are reasoned starting points, explicitly flagged as tunable rather than scientifically optimized constants.
- Authentication, case authorization, and organization scoping are implemented, but enterprise tenant provisioning, key rotation workflows, and formal isolation testing still need further work.
- A real deployment would require security review, regulatory compliance work, human review processes, model validation on representative data, monitoring, backups, and production-grade infrastructure.

## Future Scope

- Feature-engineer real, live-transaction-shaped features and train a second model specifically for live scoring.
- Add SHAP or feature-importance-based explainability for the ML side (rules are already explainable; the ML probability currently is not).
- Add an Investigation view — click a user to see their full transaction history and behavioral profile.
- Tune rule weights and the ML/rule blend ratio empirically, using the same precision/recall methodology used for model selection.
- Expand the analyst workflow with organization invitations, recovery flows, and broader role-management controls.

## Quick Reference

- **Dataset:** 284,807 transactions, 492 fraud (0.17%)
- **Final model:** Random Forest — Precision 0.96, Recall 0.80, F1 0.87, ROC-AUC 0.962, PR-AUC 0.877
- **Rule engine:** 4 rules, weighted 50/25/20/20, max score 115
- **Final risk formula:** `0.7 × ML probability + 0.3 × normalized rule score`
- **Stack:** React, Node/Express, MongoDB, Python, scikit-learn, FastAPI, Socket.IO

## Free Demo Deployment

The Render Blueprint and setup steps are documented in [DEPLOY_FREE.md](./DEPLOY_FREE.md). This free-tier configuration is for demos/staging only; it is not suitable for live financial decisions or production customer data.

## License

Specify your license here.

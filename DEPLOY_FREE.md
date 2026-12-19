# Free demo deployment

This repository includes a Render Blueprint for a **demo/staging** deployment:

- `sentinel-backend-28t1`: Node API and built React app served on the same origin.
- `sentinel-fraud-ml`: FastAPI inference service that loads the fraud model tracked in this repository.
- MongoDB Atlas M0: external database supplied by you.

Render's free web services sleep when idle and may take about a minute to wake. They have limited memory, usage, and no production SLA. Do not use this setup for live payment decisions or regulated customer data.

## 1. Rotate credentials and prepare MongoDB

The previously used MongoDB password was exposed in the development conversation. Rotate it in Atlas before deploying and use only the replacement URI in Render's environment settings. Do not add a real `.env` file to Git.

Create an Atlas database user and database. Render's free outbound IPs may not be static; if Atlas cannot be restricted to a stable egress range for your services, its network allowlist may require `0.0.0.0/0`. Only do that for a disposable demo database with a newly rotated, strong DB password, least-privilege database user, and synthetic data. Never use that network rule for a production database. Copy the replacement URI for the `MONGO_URI` variable.

## 2. Create the Render Blueprint

1. Push this repository to GitHub.
2. In Render, choose **New → Blueprint** and select the repository's `render.yaml`.
3. Use a unique service name if `sentinel-backend-28t1` or `sentinel-fraud-ml` is already taken. If you change either name, update `PUBLIC_API_URL`, `FRONTEND_URL`, and `ML_SERVICE_URL` in the Blueprint before deploying.
4. Render will prompt for values marked `sync: false`. Generate independent random values for `JWT_SECRET` and `INGESTION_API_KEY`; use at least 32 random characters for the JWT secret.
5. Generate one long random `ML_SERVICE_SECRET` and enter the **same value** for both services.
6. Enter the rotated Atlas connection string for `MONGO_URI`. `GEMINI_API_KEY` is optional and is needed only for Gemini-backed chat.
7. Deploy both services. The ML service may take several minutes on its first free build while Python packages are installed.

Do not point `ML_SERVICE_URL` at a different model service. The fraud API in this repository exposes `/ready` and `/predict` and returns `fraud_probability`; a service with a different `/openapi.json` contract cannot score these transactions.

Suggested secret generation command (run locally; never commit the output):

```sh
openssl rand -hex 32
```

Use separate generated values for `JWT_SECRET` and `INGESTION_API_KEY`; generate a third for `ML_SERVICE_SECRET`, and enter that exact third value into both Render services.

## 3. Verify deployment

Use the Render dashboard's service URLs:

- App: `https://sentinel-backend-28t1.onrender.com`
- Backend readiness: `https://sentinel-backend-28t1.onrender.com/ready`
- Backend liveness: `https://sentinel-backend-28t1.onrender.com/live`
- ML readiness: `https://sentinel-fraud-ml.onrender.com/ready`

Expected readiness responses are HTTP 200; the ML response must include `"model_loaded": true`, and backend readiness must include `"mongodb": true`.

Then verify account creation/login, refresh persistence, Overview, Live Feed, Alerts, Agents, workspace setup, one valid and one invalid ingestion request, and the ML-backed scoring flow. Review both services' logs in Render after the checks. Do not use a production database for these tests.

## 4. Free-tier caveats

- Both Render services can sleep when idle; the first request can be delayed.
- Free compute and bandwidth are limited and may change under provider terms.
- The Atlas free tier has storage/throughput limits and is not a substitute for backups.
- Atlas network access may require a broad IP allowlist for free hosts without static egress; restrict this to synthetic demo data and strong database credentials.
- No production uptime guarantee, persistent local filesystem, or production-grade scaling is provided.
- Protect the app's public demo endpoints and use synthetic data only. Upgrade infrastructure and complete security, performance, backup, monitoring, and legal reviews before production use.

# MedSignal AI

MedSignal AI is a full-stack healthcare monitoring prototype for detecting early patient-reported safety risks from social media and online communities. It transforms unstructured patient narratives into explainable risk signals, masks sensitive data, and supports operational review through cases, audit events, and scheduled monitoring runs.

## Current project status

This is a strong working prototype, not a production deployment.

It currently includes:

- login and registration
- seeded demo users plus user-created accounts
- persisted sessions with cookies
- project creation, listing, scanning, and deletion
- project-specific monitoring frequencies
- scheduler-driven due scans
- alert generation with confidence, severity, anomaly score, and trend score
- masked source traceability
- case creation from critical alerts
- audit trail logging
- report export

## Frontend flow

The frontend now follows a more natural application flow:

1. Login or create an account
2. Enter the app shell after authentication
3. Use `Overview` for the active project summary
4. Use `Projects` to create, open, scan, or delete projects
5. Use `Cases` to review escalation items
6. Use `Activity` for audit history and pipeline context

## Demo accounts

You can still use the seeded demo users:

- `safety.lead@medsignal.ai` / `demo123`
- `analyst@medsignal.ai` / `demo123`
- `reviewer@medsignal.ai` / `demo123`

You can also create your own account from the login screen.

## Project structure

- `server.py` - HTTP server, routing, auth endpoints, and cookie session handling
- `backend/app.py` - app-level orchestration for auth, scans, cases, and dashboard composition
- `backend/repository.py` - SQLite persistence, schema initialization, and data access
- `backend/analysis.py` - signal scoring, trend analysis, masking, and explainability logic
- `backend/auth.py` - password hashing and verification
- `backend/scheduler.py` - background scheduler service
- `backend/sample_data.py` - demo users, demo projects, and generated monitoring posts
- `index.html` - login screen and main application shell
- `styles.css` - responsive styles and visual system
- `app.js` - frontend state, navigation, auth flow, and API integration
- `tests/` - unit tests

## Run locally

Start the server:

```powershell
python server.py
```

Open:

```text
http://127.0.0.1:8000
```

The app will create `data/medsignal.db` automatically if it does not already exist.

## API endpoints

Public:

- `GET /api/health`
- `GET /api/session`
- `POST /api/login`
- `POST /api/register`
- `POST /api/logout`

Authenticated:

- `GET /api/dashboard`
- `GET /api/projects`
- `GET /api/projects/{projectId}`
- `GET /api/cases`
- `GET /api/scheduler/status`
- `GET /api/reports/projects/{projectId}`
- `POST /api/projects`
- `POST /api/projects/seed`
- `POST /api/projects/{projectId}/scan`
- `POST /api/scans/global`
- `POST /api/cases`
- `POST /api/scheduler/tick`
- `DELETE /api/projects/{projectId}`

## Key backend features

- SQLite-backed persistence for users, sessions, projects, scans, alerts, processed posts, cases, and audit events
- dynamic mock ingestion with scan-to-scan variation
- project frequency scheduling for real-time, daily, and weekly programs
- relation extraction between drugs and symptoms
- privacy masking for phone numbers, patient IDs, clinician names, and emails
- auto-escalation into cases for high-risk signals

## What the prototype covers well

- configurable monitoring projects
- multi-source ingestion simulation
- explainable alerting
- trend and anomaly framing
- privacy-aware traceability
- operational workflow from signal to case
- authenticated product flow

## What is still simplified

- real platform API ingestion from Reddit, X, and external communities
- trained NLP and anomaly models
- enterprise-grade access control and compliance
- advanced PHI detection beyond demo masking rules
- production job queueing, deployment, and monitoring

## Run tests

```powershell
python -m unittest discover -s tests -v
```

## Showcase guide

Use [DEMO_GUIDE.md](C:/Users/HP/Desktop/AiForBharat%20Prototype/DEMO_GUIDE.md) for the latest demo walkthrough that matches the current UI and flow.

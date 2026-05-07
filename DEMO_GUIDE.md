# MedSignal AI Demo Guide

This guide matches the current version of the project, including:

- login and registration screen
- post-login app shell
- separate `Overview`, `Projects`, `Cases`, and `Activity` sections
- project delete support
- scheduler tick support
- report export

## 1. Demo objective

Show that MedSignal AI can:

- monitor patient-generated health conversations
- identify emerging safety signals early
- explain why a signal was raised
- preserve source traceability while masking sensitive data
- support a realistic workflow from detection to review

## 2. Before starting

Run the app:

```powershell
python server.py
```

Open:

```text
http://127.0.0.1:8000
```

You have two ways to enter the app:

1. Use a seeded demo account
2. Create your own account from the login screen

Recommended quick demo login:

- Email: `safety.lead@medsignal.ai`
- Password: `demo123`

## 3. Current UI flow

The app is now meant to be shown in this order:

1. Login or register
2. Land in `Overview`
3. Go to `Projects` to manage monitoring programs
4. Return to `Overview` for scan insights
5. Go to `Cases` for escalation workflow
6. Go to `Activity` for audit trail and pipeline explanation

## 4. Suggested 5 to 7 minute showcase

### Step 1. Introduce the problem

Say:

> Traditional healthcare safety monitoring often depends on delayed formal reporting, but patients discuss side effects, worsening symptoms, and dissatisfaction much earlier in public and semi-public communities.

Then say:

> MedSignal AI listens to those early conversations, structures them into explainable safety signals, masks sensitive information, and helps teams respond faster.

### Step 2. Show the login screen

Actions:

- Open the app
- Point out both options:
  - demo login
  - create account

Say:

> The product now starts with a standard authentication flow. You can either use seeded demo users or create your own account directly from the entry screen.

### Step 3. Sign in

Actions:

- Login with `safety.lead@medsignal.ai` / `demo123`

Say:

> After login, the user lands inside the application shell instead of one large page. This makes the workflow more natural and easier to present.

### Step 4. Open the Projects section

Actions:

- Click `Projects`

What to highlight:

- all monitoring programs are grouped in one place
- create, open, scan, and delete actions live close together
- this now behaves more like a real product workflow

Say:

> The Projects section acts as the operational home for monitoring programs. Teams can create new programs, inspect existing ones, trigger scans, or remove obsolete ones from one place.

### Step 5. Load demo projects

Actions:

- Click `Load Demo Projects`

What to highlight:

- projects persist in SQLite
- each project includes description, keywords, channels, and frequency
- each frequency affects future scheduled runs

### Step 6. Open an existing project

Actions:

- Open `NeuroBalance Safety Watch`
- Let the app switch back to `Overview`

What to highlight:

- active project name and description
- risk index
- trend direction
- project summary cards

Say:

> Overview is the monitoring command surface for the selected program. It summarizes how risky the latest cycle looks and whether the signal is stable, rising, or needs review.

### Step 7. Run a project scan

Actions:

- Click `Run Active Scan`

What to highlight:

- updated metrics
- alert scores
- trend chart
- narrative summary in the scheduler/status area

Say:

> A scan simulates a new monitoring cycle. The system ingests project-matched posts, extracts drug-symptom relationships, scores novelty, compares against prior cycles, and then updates alert confidence and trend movement.

### Step 8. Explain the alerts

Actions:

- Stay in `Overview`
- Scroll to `What Needs Attention`

What to highlight:

- severity
- confidence
- anomaly score
- trend score
- explainability text

Say:

> The system is not just surfacing posts. It is turning them into explainable signals with operational fields that a reviewer can use immediately.

### Step 9. Show masked evidence

Actions:

- Scroll to `Masked Traceability`

What to highlight:

- masked phone number
- masked patient ID
- masked clinician name
- drug-to-symptom relationships

Say:

> Traceability matters in healthcare, but privacy does too. This section keeps the signal anchored to source evidence while masking common identifiers before human review.

### Step 10. Create a case

Actions:

- Click `Create Case From Top Alert`
- Go to `Cases`

What to highlight:

- the alert becomes a review item
- this demonstrates the workflow from detection to action

Say:

> A useful safety platform cannot stop at dashboards. It needs to convert meaningful alerts into operational tasks for analysts or reviewers.

### Step 11. Show scheduler behavior

Actions:

- Click `Run Scheduler Tick`

What to highlight:

- due project count
- scheduler loop status
- last tick time
- project next-run times

Say:

> This simulates recurring ingestion windows for real-time, daily, and weekly monitoring projects. It shows how the platform moves from passive viewing to proactive execution.

### Step 12. Show governance

Actions:

- Go to `Activity`

What to highlight:

- audit trail entries
- pipeline explanation

Say:

> The Activity section gives both governance and transparency: who did what, and how the system forms a signal internally.

### Step 13. Export a report

Actions:

- Return to `Overview`
- Click `Export Report`

Say:

> Reports package the selected project, latest scan, cases, and recent audit events into a handoff-ready artifact.

## 5. Best 2-minute version

If you only have 2 minutes:

1. Login
2. Load demo projects
3. Open a project
4. Run a scan
5. Show one alert and one masked evidence record
6. Create a case
7. End on the audit trail or scheduler tick

## 6. What to say if asked “Is it production-ready?”

Say:

> This is a strong working prototype. It demonstrates the core architecture, workflow, and user experience end to end, but real production use would still require live connectors, more advanced PHI detection, model-backed NLP, stronger security, and deployment-grade infrastructure.

## 7. Q&A summary

Frontend:

- login/register first
- section-based application shell
- project management separated from scan review

Backend:

- Python standard library HTTP server
- SQLite persistence
- scheduler service

Operational capabilities:

- auth and sessions
- projects
- scans
- alerts
- cases
- audit events
- report export

## 8. Recommended talking points by audience

For judges or hackathons:

- early warning from public patient chatter
- explainability
- privacy-aware evidence
- realistic end-to-end workflow

For product managers:

- clearer workflow separation
- project lifecycle management
- operational readiness of the UX

For engineers:

- full-stack architecture
- persistence model
- API flow
- scheduled execution

For healthcare stakeholders:

- earlier signal awareness
- masked traceability
- human-review workflow
- operational accountability

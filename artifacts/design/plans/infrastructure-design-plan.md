# Infrastructure Design Plan — (consolidated record)

This plan is the same one tracked at `design/plans/backend-api-infrastructure-design-plan.md`.
Recorded here under its manifest-canonical name for traceability since its answers drive
the infrastructure design of **both** units (Backend API and Frontend Web App).

## Plan Steps
- [x] Step 1: Analyzed functional design (domain-entities.md, business-logic-model.md, business-rules.md) and app-architecture.md for the Backend API unit
- [x] Step 2: Identified infrastructure touchpoints — HTTP API service, PostgreSQL database, static frontend hosting, inter-service networking, env-var-based config, logging
- [x] Step 3: Collected answers to clarifying questions (see `backend-api-infrastructure-design-plan.md`)
- [x] Step 4: Generated `infrastructure-design.md` + `deployment-architecture.md` for both units

## Approved Answers (summary)
- Q1 (Compute category): **A** — Managed PaaS (Render/Railway/Fly.io-style)
- Q2 (Database hosting): **A** — Managed Postgres add-on from the same PaaS
- Q3 (Config & secrets): **A** — Platform-native env vars + `.env.example` for local dev
- Q4 (Frontend↔Backend networking): **A** — Frontend calls Backend's public HTTPS URL directly, CORS enabled
- Q5 (Monitoring/logging): **A** — Minimal: platform logs + basic `/health` endpoint

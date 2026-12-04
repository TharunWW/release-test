# Infrastructure Design Plan — Backend API Unit (+ Shared Deployment Decisions)

**Scope note**: This project has 2 units (Backend API, Frontend Web App) sharing one PostgreSQL database and one overall deployment topology. To avoid asking the same questions twice, this plan captures the **shared infrastructure decisions** that both units' `infrastructure-design.md` artifacts will reference, plus anything Backend-API-specific. The Frontend Web App unit's infrastructure design will reuse these same answers (logged as such) rather than re-asking.

Per `specs.md` §7, the **specific hosting platform name** is explicitly deferred to the Release phase ("to be selected by AI at Release time based on best fit"). The questions below are about the **shape** of the deployment (hosting category, DB approach, config/networking/monitoring conventions) — not a specific vendor name — so that Infrastructure Design can produce a concrete, buildable architecture without pre-empting Release's platform pick.

## Plan Steps
- [x] Step 1: Analyzed functional design (domain-entities.md, business-logic-model.md, business-rules.md) and app-architecture.md for the Backend API unit
- [x] Step 2: Identified infrastructure touchpoints — HTTP API service, PostgreSQL database, static frontend hosting, inter-service networking, env-var-based config, logging
- [ ] Step 3: Collect answers to clarifying questions below
- [ ] Step 4: Generate `infrastructure-design.md` + `deployment-architecture.md` for both units

## Clarifying Questions

### Question 1 — Deployment Environment / Compute Category
Given the Simple-workflow scope and specs.md §7 (free/low-cost hosting, exact platform picked at Release), what general hosting category should the architecture assume?

A) Managed PaaS (e.g. Render/Railway/Fly.io-style) — platform builds and runs the Node.js app and a managed Postgres instance directly from the repo; simplest fit for this scope (Recommended)

B) Containerized deployment (Docker image) to a general-purpose cloud container service (e.g. ECS/Cloud Run)

C) Serverless functions for the API (e.g. API Gateway + Lambda-style) with a separate managed Postgres

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Managed PaaS (e.g. Render/Railway/Fly.io-style) — platform builds and runs the Node.js app and a managed Postgres instance directly from the repo; simplest fit for this scope (Recommended)

### Question 2 — Database Hosting Approach
How should PostgreSQL be provisioned relative to the backend service?

A) Managed Postgres add-on provided by the same PaaS as the backend (single provider, simplest networking)

B) Separate managed Postgres-as-a-service (e.g. Neon/Supabase) reached over a connection string, independent of where the backend runs

C) Self-hosted Postgres container alongside the backend

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Managed Postgres add-on provided by the same PaaS as the backend (single provider, simplest networking)

### Question 3 — Configuration & Secrets
How should environment-specific configuration (DB connection string, JWT secret, API base URL, admin seed values) be supplied to each service?

A) Platform-native environment variables set per-service in the hosting dashboard/CI, with a `.env.example` committed for local dev (no secrets committed) (Recommended)

B) A dedicated secrets-manager service (e.g. AWS Secrets Manager/Vault) in addition to env vars

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Platform-native environment variables set per-service in the hosting dashboard/CI, with a `.env.example` committed for local dev (no secrets committed) (Recommended)

### Question 4 — Networking Between Frontend and Backend
How should the deployed Frontend reach the deployed Backend?

A) Frontend calls the Backend's public HTTPS URL directly (CORS enabled on the backend for the frontend's origin) — simplest for 2 independently-deployed services (Recommended)

B) A reverse proxy / API gateway sits in front of both, so the frontend calls a single domain which routes `/api/*` to the backend

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Frontend calls the Backend's public HTTPS URL directly (CORS enabled on the backend for the frontend's origin) — simplest for 2 independently-deployed services (Recommended)

### Question 5 — Monitoring & Logging Depth
Given the Simple-workflow scope, what level of observability should the deployment architecture include?

A) Minimal — rely on the hosting platform's built-in request/console logs, plus a basic `/health` endpoint on the backend (Recommended for this scope)

B) Add structured application logging (e.g. JSON logs) in addition to the platform's built-in logs, still no external APM

C) Full APM/tracing setup (e.g. Datadog/New Relic) — generally overkill for this scope

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Minimal — rely on the hosting platform's built-in request/console logs, plus a basic `/health` endpoint on the backend (Recommended for this scope)

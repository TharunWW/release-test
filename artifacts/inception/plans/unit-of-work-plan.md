# Unit of Work Plan — Task Manager Web App

## Context
Per the approved execution plan, this system decomposes into **2 units of work**:
- **Backend API** — Node/Express + PostgreSQL REST API (auth, tasks, admin operations, seeded admin account)
- **Frontend Web App** — React SPA (login/register, task dashboard, admin panel)

This plan covers generating the mandatory unit artifacts and resolving a few decomposition details before generation.

## Steps

- [ ] Generate `artifacts/inception/units/unit-of-work.md` with unit definitions, responsibilities, and code organization strategy
- [ ] Generate `artifacts/inception/units/unit-of-work-dependency.md` with the dependency matrix between Backend API and Frontend Web App
- [ ] Generate `artifacts/inception/units/unit-of-work-story-map.md` mapping all 10 stories (US-01 through US-10) to the two units
- [ ] Validate unit boundaries and dependencies are consistent with the approved specs and stories
- [ ] Ensure all stories are assigned to a unit with no gaps

## Clarifying Questions

### Question 1 — Code Organization (Greenfield, multi-unit)
How should the two units be organized in the `code/` folder?

A) Monorepo — single `code/` folder with `code/backend/` and `code/frontend/` subfolders, one repo, independently runnable

B) Monorepo with a shared `code/common/` folder for any shared types/constants, plus `code/backend/` and `code/frontend/`

C) Fully separate top-level projects with no shared folder at all, communicating only over HTTP

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Monorepo — single `code/` folder with `code/backend/` and `code/frontend/` subfolders, one repo, independently runnable

### Question 2 — Inter-Unit Dependency / API Contract
How should the Frontend Web App depend on the Backend API?

A) Simple REST calls over HTTP/JSON to a fixed base URL (configurable via environment variable), no shared code between units

B) Shared TypeScript types/interfaces for request/response shapes (via a shared folder) to keep both units in sync

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Simple REST calls over HTTP/JSON to a fixed base URL (configurable via environment variable), no shared code between units

### Question 3 — Local Dev Wiring
For local development, how should the two units connect to avoid port/config mismatches?

A) Backend runs on a fixed port (e.g. 4000), frontend uses a `.env`-configured API base URL and/or a dev proxy pointing at it

B) Both services run behind a single reverse proxy locally so the frontend can call a relative `/api` path in both dev and production

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Backend runs on a fixed port (e.g. 4000), frontend uses a `.env`-configured API base URL and/or a dev proxy pointing at it

### Question 4 — Deployment Packaging
Since this will later be deployed to a simple hosting platform, should the two units be deployed as:

A) Two separate deployable services (one for backend, one for static frontend hosting), communicating over a public API URL

B) A single deployable unit where the backend serves the built frontend static files directly (one process, one URL)

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Two separate deployable services (one for backend, one for static frontend hosting), communicating over a public API URL

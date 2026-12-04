# Unit of Work Plan — Leave Management System

## Decomposition Overview
Based on the approved `specs.md` and `execution-plan.md`, this system naturally splits into two units of work:

1. **Backend API** (Node.js/Express + SQLite) — authentication, user management, leave request business logic
2. **Frontend Web App** (React) — role-specific UI for Admin, Manager, Employee, consuming the Backend API

No User Stories stage ran (skipped per approved execution plan), so the story map below will map **functional requirements (FRs)** from `specs.md` to units instead of stories.

## Planned Steps
- [ ] Confirm unit boundaries and responsibilities (Question 1)
- [ ] Confirm inter-unit communication / dependency approach (Question 2)
- [ ] Confirm code organization / repo layout (Question 3)
- [ ] Generate `artifacts/inception/units/unit-of-work.md` with unit definitions and responsibilities
- [ ] Generate `artifacts/inception/units/unit-of-work-dependency.md` with dependency matrix
- [ ] Generate `artifacts/inception/units/unit-of-work-story-map.md` mapping FRs to units
- [ ] Validate unit boundaries and dependencies
- [ ] Ensure all functional requirements are assigned to a unit

## Questions

### Question 1 — Unit Boundaries
Does the 2-unit split (Backend API / Frontend Web App) correctly match how you want this built, or should it be organized differently?

A) Yes — Backend API and Frontend Web App as two separate units, exactly as described above

B) Single unit — build it as one combined full-stack unit instead of splitting backend/frontend

C) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 2 — Inter-Unit Communication
How should the Frontend Web App talk to the Backend API during local development and in the generated code?

A) REST over HTTP — frontend calls backend's REST endpoints directly using a configurable base URL (e.g. `http://localhost:5000`), with CORS enabled on the backend

B) REST over HTTP with a dev-time proxy — frontend dev server proxies `/api/*` calls to the backend, so no CORS config or absolute URLs are needed

C) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 3 — Code Organization (Greenfield, multi-unit)
How should the two units be laid out in the generated `code/` folder?

A) Single repo, two top-level folders — `code/backend/` and `code/frontend/`, each independently runnable, sharing nothing but the repo root

B) Monorepo with a shared root `package.json`/workspace tooling tying both together

C) Other (please describe after [Answer]: tag below)

[Answer]: A

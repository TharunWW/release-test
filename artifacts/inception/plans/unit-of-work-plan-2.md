# Unit of Work Plan — Task Manager Web App (Version 2)

## Context
Version 2 adds per-task feedback (1-5 star rating, one entry per user per task, admin read-only list). The approved v1 decomposition into **2 units** is re-evaluated against the combined requirement (`specs-2.md`, `stories-2.md`, US-01 to US-13).

- **Backend API** — gains a Feedback module (submit/update own rating, get own rating, admin list) plus cascade deletes of feedback on task/user deletion.
- **Frontend Web App** — gains a rating control on tasks and an admin Feedback view.

## Decomposition Decision
No new unit is needed. Feedback is a small extension of data and endpoints already owned by the Backend API and UI already owned by the Frontend. A separate feedback service would add deployment and wiring cost with no benefit. The v1 answers (Q1=A monorepo, Q2=A REST only, Q3=A fixed port + env base URL, Q4=A two deployable services) still apply, so no new questions were asked.

## Steps

- [x] Generate `unit-of-work-2.md` with the updated unit definitions and responsibilities
- [x] Generate `unit-of-work-dependency-2.md` with the dependency matrix (feedback contract added)
- [x] Generate `unit-of-work-story-map-2.md` mapping all 13 stories (US-01 to US-13) to the two units
- [x] Validate unit boundaries and dependencies against `specs-2.md` and `stories-2.md`
- [x] Ensure all stories are assigned to a unit with no gaps

## Clarifying Questions (carried forward from v1, still applicable)

- Q1 Code organization: A) Monorepo with `code/backend/` and `code/frontend/`
- Q2 Inter-unit dependency: A) REST/JSON over HTTP, configurable base URL, no shared code
- Q3 Local dev wiring: A) Backend fixed port (e.g. 4000), frontend `.env` base URL
- Q4 Deployment packaging: A) Two separate deployable services

No new v2 questions: the feedback feature does not change any of these decisions.

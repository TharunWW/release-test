# Unit of Work Dependency Matrix — Task Manager Web App

## Units
1. Backend API (`code/backend/`)
2. Frontend Web App (`code/frontend/`)

## Dependency Matrix

| Depends On → | Backend API | Frontend Web App |
|---|---|---|
| **Backend API** | — | None (does not depend on frontend) |
| **Frontend Web App** | REST/JSON over HTTP via a configurable API base URL (env var) | — |

## Dependency Details

### Frontend Web App → Backend API
- **Type**: Runtime HTTP dependency only (no shared code/types — per Q2=A).
- **Contract**: REST endpoints exposed by the Backend API for:
  - Auth: register, login
  - Tasks: create, list (own), edit (own), delete (own)
  - Admin: list users, list all tasks, change user role, delete user
- **Configuration**: Frontend reads the backend's base URL from an environment variable (`REACT_APP_API_BASE_URL` or equivalent), set differently for local dev vs. production.
- **Build/generation order**: Backend API must be functionally defined (API contract finalized in Design's Functional Design stage) before Frontend Web App's calls can be implemented against it. Backend API is generated/built first in the Build phase.

### Backend API → Frontend Web App
- No dependency. The Backend API has no knowledge of or reliance on the Frontend Web App; it can be built, tested, and deployed independently.

## Implication for Design & Build Sequencing
- **Design**: Functional Design should define the Backend API's endpoints/contracts first (or in parallel, with the frontend's functional design referencing the same contract) so both units agree on request/response shapes.
- **Build**: Backend API unit is generated before the Frontend Web App unit, so the frontend's API calls can be written against the backend's actual implemented routes (not a guessed contract) — per the Codebase Completeness & Integration Integrity rules.
- **Local dev wiring**: Backend fixed port (e.g. 4000) + frontend `.env` base URL, per the approved unit-of-work plan (Q3=A).
- **Deployment**: Backend deployed first as its own service; Frontend deployed second, configured with the backend's public URL (per Q4=A — two separate deployable services).

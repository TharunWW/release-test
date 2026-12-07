# Unit of Work Dependency Matrix — Task Manager Web App (Version 2)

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
- **Type**: Runtime HTTP dependency only (no shared code/types).
- **Contract**: REST endpoints exposed by the Backend API for:
  - Auth: register, login
  - Tasks: create, list (own), edit (own), delete (own)
  - Admin: list users, list all tasks, change user role, delete user
  - **(v2) Feedback**: submit/update own rating on a task; get own rating for a task; admin-only list of all feedback
- **Configuration**: Frontend reads the backend's base URL from an environment variable, set differently for local dev vs. production.
- **Build/generation order**: Backend API is generated first so the frontend's calls (including the new feedback calls) are written against the actual implemented routes, and verified by literal path.

### Backend API → Frontend Web App
- No dependency. The Backend API can be built, tested, and deployed independently.

## Internal Dependencies Added in v2 (within Backend API)
- Feedback module depends on the Task module (view-access check, task existence) and the Auth module (caller identity and role).
- Task deletion and User deletion depend on the Feedback data (cascade delete).

## Implication for Design & Build Sequencing
- **Design**: Define the feedback endpoint contracts once in Functional Design so both units agree on paths and request/response shapes.
- **Build**: Backend first, then Frontend. The frontend's feedback calls must match the backend's registered routes exactly.
- **Local dev wiring**: Unchanged (fixed backend port + frontend `.env` base URL).
- **Deployment**: Unchanged (two services); the feedback table is added by the existing schema sync.

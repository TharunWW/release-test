# Unit Dependency Matrix — Leave Management System

## Dependency Overview

| Unit | Depends On | Dependency Type | Notes |
|---|---|---|---|
| Backend API | — (none) | — | Standalone service; no dependency on the Frontend Web App |
| Frontend Web App | Backend API | Runtime (REST over HTTP) | Calls Backend API's REST endpoints for all data and auth operations; owns no data of its own |

## Build/Design Sequencing Implication

Because the Frontend Web App depends on the Backend API's REST contract (endpoints, request/response shapes), the Backend API should be designed and built **first** (or at minimum, its API contract finalized first), so the Frontend Web App's HTTP calls can be written against the real, current contract rather than an assumed one — per the Codebase Completeness & Integration Integrity rules.

## Communication Pattern

- **Protocol**: REST over HTTP/JSON
- **Direction**: Frontend Web App → Backend API (one-way runtime dependency; Backend API never calls the Frontend)
- **Configuration**: Backend API base URL is configurable via frontend environment variable (e.g. `REACT_APP_API_BASE_URL`); Backend API enables CORS for the frontend's origin
- **Shared contracts**: None shared in code (no shared package/workspace) — the two units communicate purely over the network via the REST API contract documented in the Backend API's functional design

## Deployment Independence

Both units are independently runnable:
- Backend API: `node` process serving REST API + SQLite file, runnable standalone (e.g. via `npm start` in `code/backend/`)
- Frontend Web App: React dev server / static build, runnable standalone (e.g. via `npm start` in `code/frontend/`), pointed at a running Backend API instance via its base URL configuration

No circular dependencies exist between the two units.

# Components

| Component | Purpose | Responsibilities | Stories |
|---|---|---|---|
| auth | Identity and access | Verify credentials, hash passwords, issue/validate bearer tokens, enforce role guards | US-01 |
| leave | Leave requests | Create requests, count working days, validate dates/balance/overlap, cancel pending | US-02, US-06, US-07 |
| approvals | Manager decisions | List team pending requests, approve/reject with comment, deduct balance | US-03 |
| balance | Balance | Compute remaining days (allowance minus approved days) | US-04 |
| history | Listing | Return own requests, optional status filter | US-05 |
| db | Persistence | SQLite connection, schema creation, seed data | all |
| frontend | UI | Login, dashboard, apply form, history, approvals pages; shared design tokens | all |

## Interfaces
Each backend component exposes a FastAPI `APIRouter` (HTTP) and a service module (Python functions) used by routers. Frontend talks only to the `/api` endpoints.

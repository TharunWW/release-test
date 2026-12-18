# Application Architecture — Leave Management App

Single deployable: FastAPI backend with SQLite, serving a static HTML/CSS/JS frontend.

## Style
Layered modular monolith: Router -> Service -> db. One package per feature module.

## Documents
- [components.md](components.md)
- [component-methods.md](component-methods.md)
- [services.md](services.md)
- [component-dependency.md](component-dependency.md)
- [code-map.md](code-map.md) — exact files, data, API and conventions

## Story coverage
| Story | Component | Endpoint |
|---|---|---|
| US-01 Login | auth | POST /api/auth/login, GET /api/auth/me |
| US-02 Apply | leave | POST /api/leave |
| US-03 Approve/reject | approvals | GET /api/approvals/pending, POST /api/approvals/{id}/decision |
| US-04 Balance | balance | GET /api/balance |
| US-05 History | history | GET /api/leave |
| US-06 Cancel | leave | POST /api/leave/{id}/cancel |
| US-07 Overlap validation | leave | enforced in POST /api/leave |

## Key decisions
- Opaque bearer tokens stored in SQLite; passwords hashed with PBKDF2 (stdlib).
- Balance is computed (allowance minus approved days), never stored.
- Approval runs in one transaction to avoid over-deduction.

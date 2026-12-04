# Application Architecture — Leave Management System (Consolidated)

This document consolidates `components.md`, `component-methods.md`, `services.md`, and `component-dependency.md` into a single architectural overview.

## Architectural Decisions (from `app-architecture-plan.md`)
1. **Component granularity**: Feature/domain-based — `AuthComponent`, `UserManagementComponent`, `LeaveRequestComponent`, plus shared `DataAccessComponent` (backend) and `ApiClientComponent` (frontend).
2. **Service layer**: Dedicated service layer between thin route handlers and the data-access/repository layer — all business rules live in services, not route handlers.
3. **Error format**: Consistent JSON envelope `{ "error": { "code": "...", "message": "..." } }` with appropriate HTTP status codes, produced by a single shared error-handling middleware.

## System Overview

```
+-------------------------+         REST / JSON over HTTP          +--------------------------------+
|   Frontend Web App       |  -------------------------------->    |         Backend API             |
|   (React, code/frontend) |  <--------------------------------    |  (Node/Express, code/backend)   |
|                           |      (JWT in Authorization header)    |                                  |
|  - AuthUI                 |                                        |  - AuthComponent                |
|  - AdminUI                |                                        |  - UserManagementComponent       |
|  - EmployeeUI             |                                        |  - LeaveRequestComponent         |
|  - ManagerUI              |                                        |     (each: routes -> service     |
|  - ApiClientComponent     |                                        |      -> repository)              |
+-------------------------+                                        |  - DataAccessComponent (SQLite)  |
                                                                     +--------------------------------+
```

## Component Summary

| Unit | Component | Role |
|---|---|---|
| Backend | AuthComponent | Registration, login, JWT issuance/verification, authorization middleware |
| Backend | UserManagementComponent | Admin user CRUD + role assignment + deactivation |
| Backend | LeaveRequestComponent | Employee submission + Manager approval/rejection of leave requests |
| Backend | DataAccessComponent | SQLite schema + repository functions, shared by the three feature components' services |
| Frontend | AuthUI | Login/registration screens, JWT + role storage |
| Frontend | AdminUI | User management screens |
| Frontend | EmployeeUI | Leave request submission + own-status screens |
| Frontend | ManagerUI | All-requests review + approve/reject screens |
| Frontend | ApiClientComponent | Shared HTTP client: base URL, JWT header, error envelope parsing |

## Service Layer Summary

| Service | Backs | Depends on |
|---|---|---|
| AuthService | AuthComponent | UserRepository |
| UserManagementService | UserManagementComponent | UserRepository |
| LeaveRequestService | LeaveRequestComponent | LeaveRequestRepository |
| (shared) Error-handling middleware | all route handlers | AppError (code/message/status) |

## Key Dependency Rules
- Route handlers never talk to repositories directly — always through a service.
- Services never format HTTP responses or error JSON — they throw typed `AppError`s; a single shared middleware converts these into the standard envelope.
- Frontend never talks to SQLite or holds business logic — all data and rules live in the Backend API; the Frontend's ApiClientComponent is the sole integration point.
- Per unit dependency sequencing (`unit-of-work-dependency.md`): Backend API's REST contract (routes/methods/shapes defined above) must be finalized before the Frontend Web App's calls are implemented in Build, so Frontend code is written against the real contract, not an assumption.

## Entities (from specs.md, Section 6)
- **User**: id, name, email, password_hash, role (Admin/Manager/Employee), is_active
- **LeaveRequest**: id, employee_id, start_date, end_date, reason, status (Pending/Approved/Rejected), manager_comment, created_at, updated_at

## Traceability to Functional Requirements
All of FR-1 through FR-17 and NFR-1 through NFR-5 are covered by the components above — see `components.md` and `component-methods.md` for the per-requirement mapping already captured via each component's "Functional Requirements owned" section in `unit-of-work.md`.

## Next Step
Per-unit **Functional Design** will take `LeaveRequestService`/`UserManagementService`/`AuthService` business rules into full detail (validation edge cases, exact SQLite schema/DDL, domain entity field constraints) for each unit, building directly on the component/service/dependency structure defined here.

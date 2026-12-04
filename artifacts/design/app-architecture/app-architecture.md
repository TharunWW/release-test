# Application Architecture — Task Manager Web App (Consolidated)

**Status**: Version 1 · Consolidates `components.md`, `component-methods.md`, `services.md`, `component-dependency.md`.

## Architectural Style
Simple layered monolith per unit (approved Q5=A):
- **Backend API** (`code/backend/`): 2-layer REST API — routes/controllers call a Prisma-based data-access module directly, with no separate service-orchestration layer (approved Q1=B, Q2=A).
- **Frontend Web App** (`code/frontend/`): Component-based React SPA using Context + hooks for auth/session state (approved Q3=A), calling the backend via a thin `ApiClient` wrapper.
- Units communicate only via REST/JSON over HTTP (no shared code), consistent with `inception/units/unit-of-work-dependency.md`.
- All inter-component communication is direct, synchronous function calls — no event bus/pub-sub (approved Q4=A).

## System Diagram (text form)

```
                         +-------------------------+
                         |   Frontend Web App       |
                         |   (React SPA)            |
                         |                           |
                         |  Pages: Login/Register,  |
                         |  TaskDashboard, AdminPanel|
                         |                           |
                         |  AuthContext -> ApiClient |
                         +------------+--------------+
                                      |
                                      | REST/JSON over HTTP
                                      | (REACT_APP_API_BASE_URL)
                                      v
                         +-------------------------+
                         |     Backend API           |
                         |   (Node.js / Express)     |
                         |                           |
                         |  AuthMiddleware           |
                         |  RoleMiddleware           |
                         |                           |
                         |  AuthController           |
                         |  TaskController           |
                         |  AdminController           |
                         |                           |
                         |  PasswordHasher            |
                         |  TokenService (JWT)        |
                         |  AdminSeeder               |
                         |                           |
                         |  UserDataAccess (Prisma)  |
                         |  TaskDataAccess (Prisma)  |
                         +------------+--------------+
                                      |
                                      v
                         +-------------------------+
                         |      PostgreSQL            |
                         |  User table, Task table   |
                         +-------------------------+
```

## Components Summary
See `components.md` for full detail. Backend: `AuthController`, `TaskController`, `AdminController`, `AuthMiddleware`, `RoleMiddleware`, `PasswordHasher`, `TokenService`, `UserDataAccess`, `TaskDataAccess`, `AdminSeeder`. Frontend: `AuthContext`, `ApiClient`, `LoginPage`, `RegisterPage`, `TaskDashboardPage`, `TaskList`/`TaskItem`/`TaskForm`, `AdminPanelPage`, `UserList`/`AllTasksList`, `ProtectedRoute`/`RoleGuard`.

## Methods Summary
See `component-methods.md` for full method signatures per component (inputs/outputs). Detailed business rules/validation are deferred to Functional Design.

## Services / Orchestration Summary
See `services.md`. No dedicated backend service layer exists (per Q1=B) — orchestration (hashing+persist on register, cascade-delete-via-DB-relation on admin delete-user) lives inside controller methods. The frontend's `ApiClient` is the closest analog to a service layer, centralizing all backend communication.

## Dependency Summary
See `component-dependency.md` for the full internal dependency matrices and example request/data flows for both units, plus the cross-unit REST/JSON dependency (Frontend → Backend only).

## Traceability to Requirements
- Auth (US-01, US-02) → `AuthController`, `PasswordHasher`, `TokenService`, `UserDataAccess`, frontend `AuthContext`/`LoginPage`/`RegisterPage`.
- Task management (US-03–US-06) → `TaskController`, `TaskDataAccess`, frontend `TaskDashboardPage`/`TaskForm`/`TaskList`.
- Admin management (US-07–US-10) → `AdminController`, `RoleMiddleware`, `UserDataAccess`, `TaskDataAccess`, frontend `AdminPanelPage`/`UserList`/`AllTasksList`.
- Seeded admin (`specs.md` §5) → `AdminSeeder`.

## Open Items Carried Forward
- Exact seeded-admin initial-password mechanism remains deferred to Release (per `specs.md` §5) — `AdminSeeder`'s precise behavior will be finalized there.
- Cascade-delete of a user's tasks is implemented at the Prisma schema level (`onDelete: Cascade` on the `Task.ownerId` relation) — to be defined precisely in Functional Design's domain-entities/business-rules artifacts for the Backend API unit.

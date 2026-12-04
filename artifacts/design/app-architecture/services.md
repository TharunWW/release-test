# Services — Task Manager Web App

Per the approved architecture decisions (Q1=B: no dedicated backend service layer; Q5=A: simple layered monolith per unit), this project does **not** introduce a separate backend service-orchestration layer between controllers and data access. Multi-step orchestration (e.g. cascading deletes, role changes) is handled directly inside the relevant controller method, calling the data-access module(s) it needs. This section documents where orchestration logic actually lives, since the Application Design plan's checklist requires a services document even when no dedicated layer exists.

## Backend "orchestration points" (within controllers, not a separate layer)

### AuthController — orchestrates registration/login
- Coordinates `PasswordHasher` + `UserDataAccess` (register: hash then persist) and `PasswordHasher` + `UserDataAccess` + `TokenService` (login: verify then issue token).

### AdminController — orchestrates cascading user deletion
- Coordinates `UserDataAccess.deleteById`, which is responsible for cascading the owned `Task` records (via the Prisma schema's cascade relation) — the controller does not manually orchestrate task deletion itself, keeping the 2-layer approach (Q1=B) intact.
- Coordinates `UserDataAccess.updateRole` for role changes — a single data-access call, no additional orchestration needed.

### AdminSeeder — startup orchestration
- Runs once at backend process startup, independent of any HTTP request, coordinating `PasswordHasher` + `UserDataAccess` to seed the `admin@test.com` account idempotently.

## Frontend "service" — the API client layer

The Frontend Web App's closest equivalent to a service layer is `ApiClient` (see `components.md`): it centralizes all REST/JSON orchestration with the Backend API (attaching auth headers, parsing responses, centralizing error handling) so that page/feature components (`TaskDashboardPage`, `AdminPanelPage`, etc.) never call `fetch`/`axios` directly. `AuthContext` orchestrates session state on top of `ApiClient` (login/register/logout flows), per Q3=A (React Context + hooks).

## Why no additional service layer was introduced
Per the approved Q1=B and Q5=A decisions, this is a Simple-workflow app with a small, well-understood domain (users, tasks, roles). Introducing a dedicated service layer on the backend would add indirection without a corresponding benefit at this scope — controllers calling data access directly keeps the codebase easy to navigate end-to-end. This decision can be revisited in a future version if the domain grows (e.g. additional entities with complex cross-entity workflows).

# Application Components — Leave Management System

Per approved `app-architecture-plan.md` (Q1=A): backend components organized **by feature/domain**.

## Backend API (Unit 1) Components

### 1. AuthComponent
**Purpose**: Handles user registration, login, JWT issuance/verification, and the first-user-becomes-Admin bootstrap rule.

**Responsibilities**:
- Register a new user (hash password, apply first-user-becomes-Admin rule, default role Employee otherwise)
- Authenticate login credentials and issue a JWT
- Verify JWT on protected requests and attach the authenticated user's identity/role to the request context
- Provide role-based authorization middleware used by the other components' routes

**Interfaces** (HTTP, consumed by Frontend Web App):
- `POST /api/auth/register` — register a new user
- `POST /api/auth/login` — authenticate, returns JWT
- `GET /api/auth/me` — return the current authenticated user's profile

---

### 2. UserManagementComponent
**Purpose**: Admin-only management of user accounts and roles (FR-5 … FR-9).

**Responsibilities**:
- List all users
- Create a new user account (Admin-initiated, not self-registration)
- Edit a user's details and role (Employee / Manager / Admin)
- Deactivate a user account (soft-disable login, preserve historical records)
- Enforce Admin-only access on every route via AuthComponent's authorization middleware

**Interfaces** (HTTP, Admin-only):
- `GET /api/users` — list all users
- `POST /api/users` — create a user
- `PUT /api/users/:id` — edit a user (details/role)
- `PATCH /api/users/:id/deactivate` — deactivate a user

---

### 3. LeaveRequestComponent
**Purpose**: Employee submission and Manager approval/rejection of leave requests (FR-10 … FR-17).

**Responsibilities**:
- Create a leave request (Employee), validating date range and required fields
- List leave requests — scoped to "my requests" for Employee, "all requests" for Manager/Admin
- Approve or reject a Pending request (Manager), with optional comment
- Enforce that Approved/Rejected requests become read-only (no further status changes)
- Enforce role-based access: Employees can only create/view their own; Managers can view/act on all

**Interfaces** (HTTP):
- `POST /api/leave-requests` — submit a leave request (Employee)
- `GET /api/leave-requests` — list requests (own, for Employee; all, for Manager/Admin)
- `PATCH /api/leave-requests/:id/approve` — approve a Pending request (Manager)
- `PATCH /api/leave-requests/:id/reject` — reject a Pending request (Manager)

---

### 4. DataAccessComponent (shared, cross-cutting)
**Purpose**: Single point of SQLite access shared by the three feature components above — not itself a feature, but a necessary cross-cutting component so each feature component's service calls a consistent data layer rather than opening its own DB handle.

**Responsibilities**:
- Own the SQLite connection/file and schema (User, LeaveRequest tables)
- Provide repository-style read/write functions used by AuthComponent, UserManagementComponent, and LeaveRequestComponent's service layers
- Run schema migrations/initialization on startup

**Interfaces**: Internal module interface only (no HTTP) — `UserRepository`, `LeaveRequestRepository` functions, consumed via the Service Layer (see `services.md`).

---

## Frontend Web App (Unit 2) Components

### 5. AuthUI Component
**Purpose**: Login and registration screens; stores the JWT and the current user's role; gates routing.

**Responsibilities**:
- Render login and registration forms
- Call AuthComponent's HTTP endpoints, persist the returned JWT (e.g. in memory + localStorage)
- Expose the current user/role to the rest of the app for role-based rendering and route protection

### 6. AdminUI Component
**Purpose**: Admin-only screens for user management.

**Responsibilities**:
- Render user list, create-user form, edit-user form (role change), deactivate action
- Call UserManagementComponent's HTTP endpoints

### 7. EmployeeUI Component
**Purpose**: Employee-facing leave request screens.

**Responsibilities**:
- Render the leave request submission form (start date, end date, reason)
- Render "my requests" status list
- Call LeaveRequestComponent's HTTP endpoints (create + list-own)

### 8. ManagerUI Component
**Purpose**: Manager-facing leave review screens.

**Responsibilities**:
- Render the all-requests list with status filter
- Render approve/reject actions with an optional comment field
- Call LeaveRequestComponent's HTTP endpoints (list-all + approve/reject)

### 9. ApiClientComponent (shared, cross-cutting)
**Purpose**: Single shared HTTP client used by AuthUI/AdminUI/EmployeeUI/ManagerUI — not a feature itself, but necessary so every UI component talks to the Backend API consistently.

**Responsibilities**:
- Wrap `fetch`/axios with the configured Backend API base URL (`REACT_APP_API_BASE_URL`)
- Attach the stored JWT as an `Authorization: Bearer` header on every request
- Centralize error handling for the JSON error envelope shape (see `services.md` and the error format decision)

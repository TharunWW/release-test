# Unit of Work Definitions — Leave Management System

## Decomposition Approach
Per the approved `unit-of-work-plan.md` (Q1=A), the system is split into **2 units of work**:

1. **Backend API**
2. **Frontend Web App**

No User Stories stage was run (skipped per the approved execution plan), so this decomposition and all downstream design/build work is driven directly by the Functional Requirements (FR-1 … FR-17) in `artifacts/inception/specs/specs.md`.

---

## Unit 1: Backend API

**Type**: Service (independently runnable Node.js/Express process)

**Responsibility**: Owns all business logic, data persistence, authentication, and authorization for the Leave Management System. Exposes a REST API consumed by the Frontend Web App.

**Technology**: Node.js, Express, SQLite, JWT (auth), bcrypt (password hashing)

**Functional Requirements owned**:
- FR-1, FR-2, FR-3, FR-4 — registration, login, first-user-becomes-Admin bootstrap, route protection
- FR-5, FR-6, FR-7, FR-8, FR-9 — Admin user management (list/create/edit/deactivate, role assignment)
- FR-10, FR-11, FR-12, FR-13 — Employee leave request submission and status/history retrieval
- FR-14, FR-15, FR-16, FR-17 — Manager leave approval/rejection with optional comment
- NFR-1, NFR-2, NFR-3, NFR-4 (backend half — server-side validation) — security, auth, SQLite persistence, validation

**Key Capabilities**:
- User registration/login with JWT issuance
- Role-based authorization middleware (Admin / Manager / Employee) applied to every protected route
- User CRUD + role assignment + activate/deactivate (Admin-only)
- Leave request CRUD (create/read for Employee; read/update-status for Manager)
- SQLite schema and data access layer for `User` and `LeaveRequest` entities

---

## Unit 2: Frontend Web App

**Type**: Service (independently runnable React single-page application)

**Responsibility**: Provides role-specific UI (Admin / Manager / Employee) and consumes the Backend API's REST endpoints over HTTP. Owns no business logic or persistence of its own.

**Technology**: React (with a client-side router for role-based views)

**Functional Requirements owned (UI-facing side of)**:
- FR-1, FR-4 — login/registration forms, protected route rendering based on role
- FR-5, FR-6, FR-7, FR-8 — Admin user management screens (list, create, edit, deactivate)
- FR-10, FR-12, FR-13 — Employee leave request form and status/history view
- FR-14, FR-15, FR-16 — Manager leave review screen (list, approve/reject, comment)
- NFR-5 — responsive UI on common desktop viewport widths
- NFR-4 (frontend half — client-side validation before submit)

**Key Capabilities**:
- Login/registration pages
- Role-aware navigation/routing (Admin / Manager / Employee views)
- Admin: user list, create/edit user form, deactivate action
- Employee: leave request form, "my requests" status list
- Manager: all-requests list, approve/reject actions with optional comment

---

## Code Organization Strategy (Greenfield — per approved Q3=A)

Single repository, two top-level folders under `code/`, each independently runnable:

```
code/
├── backend/        # Node.js/Express + SQLite service
│   ├── src/
│   ├── tests/
│   ├── package.json
│   └── .env.example
└── frontend/        # React app
    ├── src/
    ├── tests/
    ├── package.json
    └── .env.example
```

No shared workspace tooling or shared root `package.json` — the two units share nothing but the repo root, consistent with the REST-over-HTTP communication approach below.

## Inter-Unit Communication (per approved Q2=A)

- Frontend Web App calls the Backend API's REST endpoints directly over HTTP, using a configurable base URL (e.g. `http://localhost:5000`) set via an environment variable.
- Backend API enables CORS for the frontend's origin so browser-based calls succeed in local development.
- No dev-time proxy is used — Design/Build must wire the frontend's HTTP client with the backend's configured base URL and ensure CORS is enabled on every response.

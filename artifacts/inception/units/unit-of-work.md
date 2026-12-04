# Unit of Work — Task Manager Web App

Per the approved unit-of-work plan (Q1=A, Q2=A, Q3=A, Q4=A), the system decomposes into **2 units of work**, organized as a monorepo.

## Code Organization
- Monorepo: single `code/` folder
  - `code/backend/` — Backend API unit
  - `code/frontend/` — Frontend Web App unit
- No shared `code/common/` folder — units communicate only via REST/JSON over HTTP (Q2=A), no shared code.
- Each unit is independently runnable.

---

## Unit 1: Backend API

**Responsibility**: Node.js/Express REST API backed by PostgreSQL. Owns all business logic, authentication, authorization, data persistence, and the seeded admin account.

**Scope**:
- Email + password registration and login (JWT/session-based auth)
- Password hashing (bcrypt or equivalent)
- Role-based access control (`user` / `admin`)
- Task CRUD scoped to the authenticated user (create, edit, delete, view own tasks)
- Admin endpoints: list all users, list all tasks (all owners), change a user's role, delete a user (cascade-deletes that user's tasks)
- Seeds the `admin@test.com` Admin account on startup/initialization
- Exposes a versioned REST API consumed by the Frontend Web App unit

**Code location**: `code/backend/`

**Technology**: Node.js, Express, PostgreSQL (e.g. via `pg` or an ORM such as Prisma/Sequelize — finalized in Design), JWT for auth, bcrypt for password hashing.

---

## Unit 2: Frontend Web App

**Responsibility**: React single-page application providing the UI for both User and Admin roles.

**Scope**:
- Registration and login forms
- Authenticated session handling (store/attach auth token, show UI based on role)
- User task dashboard: create, edit, delete, view own tasks
- Admin panel: view all users, view all tasks, change a user's role, delete a user
- Calls the Backend API over REST/JSON using a configurable base URL (env var) — no shared code with the backend (Q2=A)

**Code location**: `code/frontend/`

**Technology**: React (SPA), calling the Backend API via `fetch`/`axios`.

---

## Local Development Wiring (Q3=A)
- Backend runs on a fixed port (e.g. `4000`).
- Frontend reads the API base URL from a `.env`-configured variable (e.g. `REACT_APP_API_BASE_URL`), pointing at the backend's local port during development.

## Deployment Packaging (Q4=A)
- Deployed as **two separate services**:
  - Backend API deployed as its own service (with PostgreSQL database)
  - Frontend deployed as a static site/service
  - Frontend's production API base URL is configured to point at the deployed backend's public URL.

## Build/Deploy Order
1. **Backend API** — built and deployed first (no dependency on Frontend).
2. **Frontend Web App** — built and deployed second; depends on the Backend API's public URL being available to configure its environment variable.

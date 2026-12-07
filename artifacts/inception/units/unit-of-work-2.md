# Unit of Work — Task Manager Web App (Version 2)

Per the approved unit-of-work plan (Q1=A, Q2=A, Q3=A, Q4=A), the system decomposes into **2 units of work**, organized as a monorepo. Version 2 extends both units with per-task feedback; no unit is added.

## Code Organization
- Monorepo: single `code/` folder
  - `code/backend/` — Backend API unit
  - `code/frontend/` — Frontend Web App unit
- No shared `code/common/` folder — units communicate only via REST/JSON over HTTP, no shared code.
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
- **(v2) Task feedback**:
  - New `Feedback` table: task, user, rating (integer 1-5), timestamps; unique per (user, task)
  - Submit/update own rating on a task the caller can view (upsert); server validates whole number 1-5 and view access
  - Get the caller's own rating for a task
  - Admin-only read-only list of all feedback (task, user, rating, date)
  - **(v2)** Deleting a task deletes its feedback; deleting a user deletes the feedback they submitted (plus feedback on their tasks via the task cascade)
- Exposes a versioned REST API consumed by the Frontend Web App unit

**Code location**: `code/backend/`

**Technology**: Node.js, Express, PostgreSQL (ORM finalized in Design), JWT for auth, bcrypt for password hashing.

---

## Unit 2: Frontend Web App

**Responsibility**: React single-page application providing the UI for both User and Admin roles.

**Scope**:
- Registration and login forms
- Authenticated session handling (store/attach auth token, show UI based on role)
- User task dashboard: create, edit, delete, view own tasks
- Admin panel: view all users, view all tasks, change a user's role, delete a user
- **(v2)** 1-5 star rating control on a task showing the user's current rating or a "not rated yet" state; changing it updates the rating
- **(v2)** Admin panel Feedback view: read-only list (task, user, rating, date) with an empty state
- Calls the Backend API over REST/JSON using a configurable base URL (env var)

**Code location**: `code/frontend/`

**Technology**: React (SPA), calling the Backend API via `fetch`/`axios`.

---

## Local Development Wiring (Q3=A)
- Backend runs on a fixed port (e.g. `4000`).
- Frontend reads the API base URL from a `.env`-configured variable pointing at the backend's local port during development.

## Deployment Packaging (Q4=A)
- Deployed as **two separate services**: Backend API (with PostgreSQL) and Frontend as a static site.
- Frontend's production API base URL points at the deployed backend's public URL.
- **(v2)** The new Feedback table is created by the existing schema-sync step on deploy; no new infrastructure is needed.

## Build/Deploy Order
1. **Backend API** — built and deployed first (no dependency on Frontend).
2. **Frontend Web App** — built and deployed second.

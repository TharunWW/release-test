# Build Instructions (Version 2) — Task Manager with Per-Task Feedback

Version 2 adds a 1–5 star rating per task, a `Feedback` table, and an admin Feedback view. All version 2 code lives in `code/v2/` (a copy of version 1 plus the feedback changes). Version 1 in `code/` is untouched.

## Prerequisites

- **Node.js**: v18+ (plain Node.js/React, no TypeScript compiler)
- **npm**: v9+
- **PostgreSQL**: v14+ reachable locally, OR Docker (`docker run -p 5432:5432 -e POSTGRES_PASSWORD=password -e POSTGRES_DB=task_manager -e POSTGRES_USER=user postgres:16`)
- **Prisma CLI**: backend devDependency, no global install needed

## Project Layout

```
code/v2/
├── backend/   (Node.js + Express + Prisma + PostgreSQL)
└── frontend/  (React SPA, react-scripts)
```

---

## Build Steps — Backend API (`code/v2/backend/`)

### 1. Install Dependencies
```bash
cd code/v2/backend
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```
Set `DATABASE_URL` (e.g. `postgresql://user:password@localhost:5432/task_manager?schema=public`), `JWT_SECRET` (any non-empty string), `PORT=4000`, `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`, and `CORS_ORIGIN=http://localhost:3000`. No new environment variables were added for feedback.

### 3. Provision the Database Schema (v2: includes the Feedback table)
```bash
npm run prisma:generate
npm run prisma:migrate:dev
```
This applies the additive migration that creates `Feedback` (unique on `taskId` + `userId`, rating 1–5, cascade delete on both the task and user relations). Existing `User` and `Task` data is untouched. **The migration must be applied before the server starts**, otherwise the feedback endpoints and `myRating` in task lists will fail.

### 4. "Build" the Backend (syntax sweep)
```bash
find src -name "*.js" -exec node --check {} \;
```
Expected: no output. The sweep must cover the new `feedbackController.js`, `feedbackRoutes.js` and `feedbackDataAccess.js`.

### 5. Verify Build Success
- `npm install` has no `npm ERR!` lines
- Migration ends with `Your database is now in sync with your schema`
- `node --check` prints nothing

---

## Build Steps — Frontend Web App (`code/v2/frontend/`)

### 1. Install Dependencies
```bash
cd code/v2/frontend
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```
Set `REACT_APP_API_BASE_URL=http://localhost:4000` (no trailing slash).

### 3. Build the Frontend (the compile gate)
```bash
npm run build
```
This runs a real webpack build and fails on unresolved imports. It must resolve the new `RatingControl` and `AllFeedbackList` imports.

### 4. Verify Build Success
- `Compiled successfully.` and a `build/` folder with `index.html` and `static/js/*.js`
- ESLint warnings are acceptable; compile errors are not

---

## Running Both Units Together Locally

1. Start Postgres and apply the backend migration once (Backend step 3).
2. Terminal 1: `cd code/v2/backend && npm start` (listens on `4000`, seeds the admin on first boot).
3. Terminal 2: `cd code/v2/frontend && npm start` (listens on `3000`).
4. Confirm wiring: the frontend's `REACT_APP_API_BASE_URL` matches the backend port, and the backend's `CORS_ORIGIN` matches the frontend origin. No proxy is needed.
5. Follow the smoke flow in `integration-test-instructions-2.md`.

**Deploy order (version 2)**: the backend with the new migration must be live before the version 2 frontend is published, because the frontend calls the new feedback endpoints.

## Troubleshooting

- **`Can't reach database server`**: Postgres not running or `DATABASE_URL` wrong. Fix it and rerun `npm run prisma:migrate:dev`.
- **Every request 500s, or feedback calls fail with a missing table/model error**: `npm run prisma:generate` or the migration was skipped. Run both, then restart.
- **CORS errors in the browser**: backend `CORS_ORIGIN` must equal the frontend origin exactly, including the port.
- **Frontend `Module not found`**: rerun `npm install` and check the import path against the files under `code/v2/frontend/src/`.

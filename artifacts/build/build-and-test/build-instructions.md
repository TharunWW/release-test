# Build Instructions — Task Manager (Backend API + Frontend Web App)

## Prerequisites

- **Node.js**: v18+ (both units are plain Node.js/React — no TypeScript compiler involved)
- **npm**: v9+ (ships with Node 18)
- **PostgreSQL**: v14+ reachable locally, OR Docker (`docker run -p 5432:5432 -e POSTGRES_PASSWORD=password -e POSTGRES_DB=task_manager -e POSTGRES_USER=user postgres:16`)
- **Prisma CLI**: already included as a backend devDependency (`prisma`) — no global install needed
- **System Requirements**: minimal — a single small Postgres instance plus two Node processes

## Project Layout

```
code/
├── backend/   (Node.js + Express + Prisma + PostgreSQL)
└── frontend/  (React SPA, Create React App / react-scripts)
```

---

## Build Steps — Backend API (`code/backend/`)

### 1. Install Dependencies
```bash
cd code/backend
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```
Edit `.env`:
- `DATABASE_URL` → point at your local/test Postgres instance, e.g.
  `postgresql://user:password@localhost:5432/task_manager?schema=public`
- `JWT_SECRET` → any non-empty string for local/dev use
- `PORT` → `4000` (default; hosting platforms inject their own at Release time)
- `ADMIN_SEED_EMAIL` → `admin@test.com` (already defaulted)
- `ADMIN_SEED_PASSWORD` → set a real value for local testing (Release finalizes the
  production first-login mechanism — see `artifacts/build/backend-api/docs/api-reference.md`)
- `CORS_ORIGIN` → `http://localhost:3000` (matches the frontend's default dev port — must
  stay in sync with wherever the frontend is actually served from)

### 3. Provision the Database Schema
```bash
npm run prisma:generate
npm run prisma:migrate:dev
```
This creates the `User`/`Task` tables (with cascade-delete on owner removal) defined in
`prisma/schema.prisma`.

### 4. "Build" the Backend
There is no separate compile/bundle step — this is plain Node.js (CommonJS), run directly
by the Node runtime. The closest equivalent to a compile-check is a syntax check over every
source file:
```bash
find src -name "*.js" -exec node --check {} \;
```
Expected output: no errors printed for any file — `node --check` exits non-zero and prints
a `SyntaxError` for any file it can't parse.

### 5. Verify Build Success
- **Expected Output**: `npm install` completes with no `npm ERR!` lines; migration completes
  with `Your database is now in sync with your schema`; `node --check` prints nothing.
- **Build Artifacts**: none (interpreted at runtime) — `node_modules/` and the generated
  Prisma client under `node_modules/.prisma/client` are the only generated output.

---

## Build Steps — Frontend Web App (`code/frontend/`)

### 1. Install Dependencies
```bash
cd code/frontend
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```
Edit `.env`:
- `REACT_APP_API_BASE_URL` → `http://localhost:4000` for local dev (must match wherever the
  backend from above is actually listening — no trailing slash)

### 3. Build the Frontend
```bash
npm run build
```
This runs `react-scripts build` (a real webpack production build) — this **is** the
project's compile gate: it resolves every import, runs Babel/JSX transforms, and fails the
build on unresolved modules or syntax errors, catching the class of bug a lenient test
transpiler would miss.

### 4. Verify Build Success
- **Expected Output**: `Compiled successfully.` printed at the end, with a `build/` folder
  containing static assets (`build/index.html`, `build/static/js/*.js`, etc.)
- **Build Artifacts**: `code/frontend/build/` — a static bundle deployable to any static host
- **Common Warnings**: ESLint warnings (e.g. unused variable) are acceptable and do not fail
  the build; only actual compile errors do

---

## Running Both Units Together Locally (required before declaring the app "working")

1. Start Postgres (see Prerequisites) and run the backend's migration (Step 3 above) once.
2. In one terminal: `cd code/backend && npm start` → Express listens on `PORT` (default
   `4000`). On first boot it seeds the admin account (`ADMIN_SEED_EMAIL`/`ADMIN_SEED_PASSWORD`)
   if no admin exists yet.
3. In a second terminal: `cd code/frontend && npm start` → react-scripts dev server listens
   on `3000` (CRA's default) and opens the browser automatically.
4. **Confirm the wiring actually connects** — this is not optional:
   - Frontend's `REACT_APP_API_BASE_URL` (`http://localhost:4000`) must match the backend's
     actual listening port.
   - Backend's `CORS_ORIGIN` (`http://localhost:3000`) must match the frontend's actual
     origin — a mismatch here produces CORS errors in the browser console on every API call,
     even though both servers "boot fine" in isolation.
   - No dev-time proxy is required — the frontend calls the backend's absolute URL directly
     over CORS-permitted HTTP, so there is nothing else to reconcile.
5. Open `http://localhost:3000`, and follow the smoke-test flow in
   `integration-test-instructions.md` (register → login → create a task → admin panel) to
   confirm the two units genuinely talk to each other, not just that each one boots.

## Troubleshooting

### Backend fails to start — `Can't reach database server`
- **Cause**: Postgres not running, or `DATABASE_URL` points at the wrong host/port/credentials
- **Solution**: Confirm Postgres is listening on the host/port in `DATABASE_URL`; re-run
  `npm run prisma:migrate:dev` once it's reachable

### Backend starts but every request 500s
- **Cause**: `npm run prisma:generate` was skipped, so the Prisma client is stale/missing
- **Solution**: Re-run `npm run prisma:generate`, then restart the server

### Frontend shows CORS errors in the browser console
- **Cause**: `CORS_ORIGIN` on the backend doesn't match the frontend's actual origin
- **Solution**: Update the backend `.env`'s `CORS_ORIGIN` to the exact frontend URL (including
  port), restart the backend

### `npm run build` (frontend) fails with "Module not found"
- **Cause**: a component imports a file that doesn't exist, or a dependency wasn't installed
- **Solution**: re-run `npm install`; check the import path reported in the error exactly
  against the file tree under `code/frontend/src/`

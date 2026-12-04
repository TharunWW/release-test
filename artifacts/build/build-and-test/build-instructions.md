# Build Instructions — Leave Management System

Two independently-buildable units live under `code/`: `code/backend/` (Node.js/Express/SQLite)
and `code/frontend/` (React/Vite). Build the backend first — the frontend's dev server
proxies no requests, it just calls the backend's default port directly, so the backend
should be up before the frontend is exercised end-to-end.

## Prerequisites
- **Node.js**: v18.x or later (both units use native `fetch`/ESM-friendly tooling)
- **npm**: v9.x or later
- **System Requirements**: Any OS with Node support; no external DB server — SQLite is a
  local file (`code/backend/data/leave_management.sqlite`), created automatically on first run
- **Environment Variables**: see each unit's `.env.example` below — no secrets need to be
  obtained externally, defaults work out of the box for local dev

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
`.env` defaults (already correct for local dev — no edits required to get started):
```
PORT=5000
JWT_SECRET=change-this-secret-in-production
JWT_EXPIRES_IN=24h
DB_PATH=./data/leave_management.sqlite
CORS_ORIGIN=http://localhost:5173
```
> Change `JWT_SECRET` before any non-local deployment.

### 3. Build
There is no separate compile step — this is plain Node.js (CommonJS). "Build" here means
installing dependencies and confirming the app boots:
```bash
npm start
```
The SQLite database file and its tables are created automatically on first boot (see
`src/db/`), including the first-user-becomes-Admin bootstrap logic.

### 4. Verify Build Success
- **Expected Output**: console log confirming `Server listening on port 5000` with no
  uncaught exceptions.
- **Build Artifacts**: `code/backend/data/leave_management.sqlite` (created on first run).
- **Common Warnings**: none expected; `better-sqlite3` may print a one-time native-binding
  rebuild notice on install depending on platform — this is normal.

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
`.env` default:
```
VITE_API_BASE_URL=http://localhost:5000
```
This matches the Backend API's default `PORT=5000` — no changes needed for local dev.

### 3. Build
```bash
npm run build
```
Produces a production bundle in `code/frontend/dist/`.

### 4. Verify Build Success
- **Expected Output**: Vite reports a successful build with output file sizes, no errors.
- **Build Artifacts**: `code/frontend/dist/` (static assets + `index.html`).
- **Common Warnings**: Tailwind/PostCSS may emit informational build-time logs — not errors.

## Running Both Units Together (Local Dev)

```bash
# Terminal 1
cd code/backend && npm run dev     # http://localhost:5000

# Terminal 2
cd code/frontend && npm run dev    # http://localhost:5173
```
The backend's `CORS_ORIGIN` default (`http://localhost:5173`) matches Vite's default dev
port, and the frontend's `VITE_API_BASE_URL` default (`http://localhost:5000`) matches the
backend's default `PORT` — both connect out of the box with their `.env.example` defaults,
no proxy configuration required.

**Primary flow to confirm wiring**: open `http://localhost:5173/register`, register the
first account (becomes Admin per FR-2), log in, and confirm `GET /api/auth/me` resolves and
the Admin Users screen loads real data — this exercises the full stack (routing, auth
middleware, SQLite read) rather than just a static page load.

## Troubleshooting

### Build Fails with Dependency Errors
- **Cause**: Node version too old, or `better-sqlite3` native binding failed to build.
- **Solution**: Confirm Node 18+; rerun `npm install`; on Linux ensure `python3`/build
  essentials are present for native module compilation (rare on modern prebuilt binaries).

### Backend Fails to Start
- **Cause**: Port 5000 already in use, or `.env` missing.
- **Solution**: `cp .env.example .env`; change `PORT` if 5000 is occupied (and update the
  frontend's `VITE_API_BASE_URL` + backend's `CORS_ORIGIN` to match).

### Frontend Can't Reach Backend (network errors in browser console)
- **Cause**: Backend not running, or `VITE_API_BASE_URL`/`CORS_ORIGIN` mismatched.
- **Solution**: Confirm backend is running first; confirm both `.env` files use matching
  ports; restart the Vite dev server after changing `.env` (Vite only reads env at startup).

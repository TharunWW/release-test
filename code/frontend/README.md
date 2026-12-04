# Leave Management System — Frontend Web App

React (Vite) single-page app providing role-specific screens for Admin, Manager, and
Employee, consuming the Backend API's REST endpoints over HTTP/JSON. Owns no business
logic or persistence of its own.

## Requirements

- Node.js 18+
- The Backend API running locally (see `code/backend/README.md`) — default `http://localhost:5000`

## Setup

```bash
cd code/frontend
npm install
cp .env.example .env
npm run dev
```

The dev server starts on `http://localhost:5173` by default (Vite's default port), which
matches the Backend API's default `CORS_ORIGIN` — no proxy configuration is needed as long
as both services run on their default ports.

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `VITE_API_BASE_URL` | Base URL of the Backend API | `http://localhost:5000` |

## Running Tests

```bash
npm test
```

Runs the Vitest suite (component, route-guard, and API-client tests) using `jsdom` and
React Testing Library — all backend calls are mocked; no network access or running backend
is required to run these tests.

## Screens by Role

| Route | Role | Screen |
|---|---|---|
| `/login` | Public | Sign in |
| `/register` | Public | Create account — **the first account ever registered becomes Admin** (server-side, FR-2) |
| `/my-requests` | Any authenticated role | Submit a leave request and view your own request history |
| `/all-requests` | Manager, Admin | View every employee's leave requests; approve/reject pending ones |
| `/admin/users` | Admin only | Create/edit users, assign roles, deactivate users |

## Build

```bash
npm run build
```

Outputs a static production build to `dist/`, servable by any static file host or
reverse proxy in front of the Backend API.

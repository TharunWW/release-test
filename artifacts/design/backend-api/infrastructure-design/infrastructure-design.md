# Infrastructure Design — Backend API Unit

**Status**: Version 1 · Based on approved `design/plans/backend-api-infrastructure-design-plan.md` (Q1=A, Q2=A, Q3=A, Q4=A, Q5=A).

## 1. Compute
- **Category**: Managed PaaS (e.g. Render/Railway/Fly.io-style — exact vendor selected in Release per `specs.md` §7).
- The platform builds and runs the Node.js/Express app (`code/backend/`) directly from the repository (build command `npm install && npx prisma generate`, start command `npm start`/`node src/index.js`, finalized in Build's build-and-test instructions).
- Runs as a single long-lived web service process listening on a platform-assigned `PORT` env var (fallback to `4000` for local dev, per `unit-of-work.md`).
- Stateless process — no local/session state held in memory beyond the request lifecycle; all persistent state lives in PostgreSQL. This allows the platform to restart/redeploy the service without data loss and (if ever needed) run more than one instance safely.

## 2. Database
- **Provisioning**: Managed PostgreSQL add-on provisioned by the same PaaS as the backend service (single provider, simplest networking — Q2=A).
- The database is reached via a single connection string (`DATABASE_URL`), supplied as an environment variable to the backend service — never hardcoded.
- Prisma (the chosen ORM, per `app-architecture.md`) manages the schema via migrations (`prisma migrate deploy` at deploy time) and connects using `DATABASE_URL`.
- **Cascade delete**: the `Task.ownerId → User.id` relation is defined with `onDelete: Cascade` directly in the Prisma schema, so deleting a `User` row cascades to that user's `Task` rows at the database level (per `domain-entities.md`, BR-13) — no application-level cascade loop needed.
- **Backups**: rely on the PaaS's default automated backup/snapshot mechanism for its managed Postgres add-on (no additional custom backup infrastructure for this scope).

## 3. Seeded Admin Account
- On backend startup, `AdminSeeder` checks whether a `User` row with `email = 'admin@test.com'` already exists.
- If it does not exist, it is created with `role = 'admin'`. The exact initial-password mechanism is deferred to Release (per `specs.md` §5 and `app-architecture.md`'s Open Items) — infrastructure-wise, this seeding step runs as part of the backend process's startup sequence (not a separate infrastructure job/cron), so it requires no additional infrastructure component beyond the backend service itself and its database connection.

## 4. Configuration & Secrets
Per Q3=A, all environment-specific values are supplied as platform-native environment variables, set per-service in the hosting dashboard (and in CI, for the Verify pipeline):

| Variable | Purpose | Set where |
|---|---|---|
| `DATABASE_URL` | Postgres connection string | Hosting platform (auto-populated by the managed Postgres add-on) |
| `JWT_SECRET` | Signing secret for auth tokens (`TokenService`) | Hosting platform (generated secret, never committed) |
| `PORT` | Port the Express server listens on | Hosting platform (usually auto-injected) |
| `ADMIN_SEED_EMAIL` | Seeded admin email (`admin@test.com`) | Hosting platform / `.env` |
| `ADMIN_SEED_PASSWORD` (if applicable) | Seeded admin initial password mechanism — finalized in Release | Hosting platform (never committed) |
| `CORS_ORIGIN` | Allowed frontend origin for CORS | Hosting platform, set to the deployed frontend's public URL |

- A `code/backend/.env.example` (written in Build) documents every variable name with a placeholder value, with no real secrets committed.
- No dedicated secrets-manager service is used for this scope (Q3=A) — the platform's own env-var store is sufficient.

## 5. Networking
- Per Q4=A, the Backend API is reachable directly over its own public HTTPS URL assigned by the hosting platform (e.g. `https://task-manager-backend.<platform-domain>`).
- **CORS**: the backend enables CORS for exactly one origin — the deployed Frontend's public URL (via `CORS_ORIGIN`) — rejecting all other origins. During local development, `CORS_ORIGIN` is set to the frontend's local dev URL (e.g. `http://localhost:3000`).
- No reverse proxy or API gateway sits in front of the backend for this scope (Q4=A) — it is called directly.
- All traffic is HTTPS-only (the hosting platform terminates TLS automatically for its assigned domain).

## 6. Monitoring & Logging
- Per Q5=A, observability is minimal:
  - A `GET /health` endpoint on the backend returns `200 OK` with a basic status payload (used for the platform's own health checks, and as the primary "is it up" signal for the Build/Verify phases).
  - All other observability relies on the hosting platform's built-in request and console logs (`console.log`/`console.error` for request/error logging) — no structured JSON logging or external APM for this scope.

## 7. Scaling & Availability
- Single instance is sufficient for this Simple-workflow scope — no auto-scaling, load balancer, or multi-region setup.
- The managed PaaS's own uptime/restart-on-crash behavior is relied on for basic availability; no custom orchestration.

## Traceability
- Derived from `app-architecture.md` (component topology), `domain-entities.md` (cascade-delete requirement), and `business-logic-model.md` (seeded admin behavior) for the Backend API unit, plus the approved Q1–Q5 answers in `backend-api-infrastructure-design-plan.md`.

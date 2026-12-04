# Deployment Architecture — Backend API Unit

**Status**: Version 1 · Companion to `infrastructure-design.md` for this unit.

## Deployment Topology (text diagram)

```
                     Internet (HTTPS)
                            |
                            v
          +--------------------------------------+
          |   Managed PaaS — Backend Service        |
          |   (code/backend/, Node.js/Express)       |
          |                                           |
          |   Public URL: https://<backend>.<paas>  |
          |   Listens on: $PORT                      |
          |   CORS allowed origin: $CORS_ORIGIN      |
          |                                           |
          |   GET /health  -> 200 OK                 |
          |   /api/auth/*  -> AuthController          |
          |   /api/tasks/* -> TaskController          |
          |   /api/admin/* -> AdminController         |
          +--------------------+---------------------+
                                |
                                | DATABASE_URL (TLS connection string)
                                v
          +--------------------------------------+
          |   Managed PostgreSQL Add-on               |
          |   (same PaaS provider)                   |
          |                                           |
          |   Tables: User, Task                      |
          |   Automated backups (platform default)   |
          +--------------------------------------+
```

## Deployment Steps (high-level — finalized in Release)
1. Provision the managed Postgres add-on on the chosen PaaS; capture the generated `DATABASE_URL`.
2. Create the Backend API service on the PaaS, pointed at `code/backend/` in the repository.
3. Set environment variables on the service: `DATABASE_URL`, `JWT_SECRET`, `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD` (mechanism TBD in Release), `CORS_ORIGIN` (set once the Frontend's URL is known — see Build/Deploy Order below).
4. Run `npx prisma migrate deploy` (via the platform's build/release step) to apply the schema.
5. Start the service; `AdminSeeder` runs on first boot and seeds `admin@test.com` if absent.
6. Confirm `GET /health` returns `200 OK` on the assigned public URL.

## Build/Deploy Order (per `unit-of-work.md`)
This unit is deployed **first** — the Frontend Web App unit's `CORS_ORIGIN` (on this service) and its own `REACT_APP_API_BASE_URL` (pointing back at this service) are both only knowable once this unit's public URL is assigned.

## Environments
- **Local development**: backend runs on fixed port `4000`; `DATABASE_URL` points at a local/dev Postgres instance (e.g. via Docker or a free-tier dev database); `CORS_ORIGIN=http://localhost:3000`.
- **Production (Release)**: as described above, with the PaaS-assigned public URL and managed Postgres.

## Traceability
- Reflects the approved Q1 (PaaS compute), Q2 (managed Postgres add-on), Q3 (env-var config), Q4 (direct HTTPS + CORS), Q5 (minimal monitoring) decisions from `backend-api-infrastructure-design-plan.md`.

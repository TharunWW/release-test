# Deployment Architecture — Backend API Unit (Version 2)

**Status**: Version 2 · Companion to `infrastructure-design-2.md`.

## Deployment Topology (text diagram)

```
                     Internet (HTTPS)
                            |
                            v
          +--------------------------------------+
          |   Managed PaaS - Backend Service         |
          |   (code/backend/, Node.js/Express)       |
          |                                          |
          |   Listens on: $PORT                      |
          |   CORS allowed origin: $CORS_ORIGIN      |
          |                                          |
          |   GET /health          -> 200 OK         |
          |   /api/auth/*          -> AuthController |
          |   /api/tasks/*         -> TaskController |
          |   /api/tasks/:id/feedback -> FeedbackController (new) |
          |   /api/admin/*         -> AdminController|
          |   /api/admin/feedback  -> FeedbackController (new)    |
          +--------------------+---------------------+
                                |
                                | DATABASE_URL (TLS)
                                v
          +--------------------------------------+
          |   Managed PostgreSQL                     |
          |   Tables: User, Task, Feedback (new)     |
          |   Feedback: unique(taskId,userId),       |
          |   FK cascade to Task and User            |
          +--------------------------------------+
```

## Deployment Steps (high-level — finalized in Release)
1. Provision/reuse the managed Postgres and its `DATABASE_URL`.
2. Deploy the Backend API service from `code/backend/` (v2 code).
3. Set env vars (unchanged set: `DATABASE_URL`, `JWT_SECRET`, `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`, `CORS_ORIGIN`, `PORT`).
4. Run `npx prisma migrate deploy` — applies the additive migration that creates `Feedback` (existing `User`/`Task` data preserved).
5. Start the service; `AdminSeeder` is a no-op if the admin already exists.
6. Confirm `GET /health` returns `200 OK`, then smoke-test a feedback `PUT` and the admin `GET /api/admin/feedback`.

## Build/Deploy Order
Unchanged: backend first, then frontend (the frontend build embeds the backend URL). For v2, the backend with the new migration must be live before the v2 frontend is published, so the rating UI never calls missing endpoints.

## Environments
Unchanged: local backend on `4000` with local Postgres; production on the platform-assigned URL.

## Traceability
Reflects v1 Q1–Q5 decisions plus `infrastructure-design-2.md`.

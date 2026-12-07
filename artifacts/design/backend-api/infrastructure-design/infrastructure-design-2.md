# Infrastructure Design — Backend API Unit (Version 2)

**Status**: Version 2 · Based on `backend-api-infrastructure-design-plan.md` (Q1–Q5 = A) and `backend-api-infrastructure-design-plan-2.md`. Combined v1 + per-task feedback (`specs-2.md`).

## 1. Compute
- **Category**: Managed PaaS-style compute (exact vendor selected in Release per `specs-2.md`).
- Node.js/Express app (`code/backend/`), build `npm install && npx prisma generate`, start `node src/index.js`. Listens on `PORT` (fallback `4000` locally).
- Stateless; all state in PostgreSQL. **v2: no change** — feedback routes (`PUT/GET /api/tasks/:taskId/feedback`, `GET /api/admin/feedback`) are served by the same single process.

## 2. Database
- Managed PostgreSQL, reached via `DATABASE_URL`; Prisma manages schema with `prisma migrate deploy` at deploy time.
- **Cascade delete (v1)**: `Task.ownerId → User.id` with `onDelete: Cascade`.
- **New in v2 — `Feedback` table** (per `domain-entities-2.md`):
  - Columns: `id`, `taskId`, `userId`, `rating` (integer 1–5, no comment), `createdAt`, `updatedAt`.
  - Unique constraint on (`taskId`, `userId`) — one entry per user per task; resubmission is an upsert.
  - `Feedback.taskId → Task.id` and `Feedback.userId → User.id`, both `onDelete: Cascade`. Deleting a task removes its feedback; deleting a user removes feedback they wrote and, via their tasks, feedback on those tasks. Enforced at database level, no application loop.
  - Index on `taskId` (covered by the unique composite) and on `userId` for the cascade and the "my rating" lookup.
- **Migration**: one additive Prisma migration creating `Feedback`; no change to existing tables, so existing data is unaffected and the migration is safe to apply on the existing database.
- **Backups**: unchanged; platform default automated backups cover the new table. Negligible storage growth (small rows, at most one per user per task).

## 3. Seeded Admin Account
Unchanged from v1 (startup `AdminSeeder`).

## 4. Configuration & Secrets
Unchanged. **No new environment variables** are introduced by feedback. `.env.example` is unchanged.

## 5. Networking
Unchanged: direct public HTTPS, CORS for the single `CORS_ORIGIN`. The new endpoints use `Authorization` header like existing ones; CORS allowed methods must include `PUT` (already needed for task update) and the `Authorization` header.

## 6. Monitoring & Logging
Unchanged: `GET /health` plus platform logs. Feedback errors are logged with `console.error` like other controllers.

## 7. Scaling & Availability
Unchanged: single instance. Feedback adds light reads/writes only.

## Traceability
Derived from `app-architecture-2.md`, `domain-entities-2.md`, `business-rules-2.md` (BR-16..BR-21) and the unchanged v1 infrastructure decisions.

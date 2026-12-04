# Task Manager — Backend API

Node.js + Express REST API backing the Task Manager web app, using Prisma ORM over PostgreSQL.

## Features

- Email + password registration/login (bcrypt-hashed passwords, JWT auth, 1-hour token expiry)
- Role-based access control: `user` and `admin`
- Users can create, edit, delete and view only their own tasks
- Admins can view all users and all tasks, change a user's role, and delete users
- A "zero-admin safeguard" prevents the last remaining admin from being demoted or deleted
- A seeded admin account (`admin@test.com`) is created automatically on first startup if no admin exists

## Prerequisites

- Node.js 18+
- PostgreSQL 14+ (a reachable connection string)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy the environment template and fill in real values:
   ```bash
   cp .env.example .env
   ```
   Required variables:
   | Variable | Description |
   |---|---|
   | `DATABASE_URL` | PostgreSQL connection string (Prisma format) |
   | `JWT_SECRET` | Secret used to sign auth tokens |
   | `PORT` | Port the server listens on (default `4000`) |
   | `ADMIN_SEED_EMAIL` | Email for the seeded admin account (default `admin@test.com`) |
   | `ADMIN_SEED_PASSWORD` | Initial password for the seeded admin account — **change this after first login** |
   | `CORS_ORIGIN` | Allowed origin for the frontend (e.g. the deployed frontend URL) |

3. Generate the Prisma client and apply the schema to your database:
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```
   (During local development, `npm run prisma:migrate:dev` can be used instead.)

4. Start the server:
   ```bash
   npm start
   ```
   On startup, the server seeds the admin account (if no admin exists yet) and then begins listening on `PORT`.

## Running Tests

```bash
npm test
```

Runs all unit tests and integration tests (Jest + Supertest).

## API Overview

See [`../../artifacts/build/backend-api/docs/api-reference.md`](../../artifacts/build/backend-api/docs/api-reference.md) for the full endpoint reference.

Base routes (mounted in `src/app.js`):
- `GET /health` — **not** under `/api`
- `POST /api/auth/register`, `POST /api/auth/login`
- `GET/POST /api/tasks`, `PUT/DELETE /api/tasks/:id` (owner-scoped, auth required)
- `GET /api/admin/users`, `PATCH /api/admin/users/:id/role`, `DELETE /api/admin/users/:id`
- `GET /api/admin/tasks`

All admin routes require both a valid token and `role: "admin"`.

## Project Structure

```
src/
  config/        env/config loading
  db/             Prisma client singleton
  utils/          password hashing, JWT token service
  dataAccess/     Prisma queries (users, tasks)
  middleware/     auth, role-gating, error handling
  controllers/    auth, task, admin request handlers
  routes/         Express routers
  seed/           admin account seeding
  app.js          Express app assembly
  index.js        entrypoint (seed + listen)
prisma/
  schema.prisma   User/Task models
tests/
  unit/           unit tests (mocked dependencies)
  integration/    Supertest end-to-end route tests
```

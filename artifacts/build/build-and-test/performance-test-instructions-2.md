# Performance Test Instructions (Version 2) — Task Manager with Per-Task Feedback

## Scope Note
This is a small internal task manager. Performance testing is a lightweight smoke check to catch obvious regressions, mainly in the new `myRating` lookup and the admin feedback list.

## Targets
- **Response Time**: p95 < 300ms under light load
- **Throughput**: comfortably handle 20 concurrent users
- **Error Rate**: 0%

## Setup
Run both units as in `build-instructions-2.md`, against a disposable database with the Feedback migration applied. Seed a few dozen tasks and ratings so the lists are not empty.
```bash
npm install -g autocannon
```

## Run Performance Tests

### 1. Login (unchanged)
```bash
autocannon -c 10 -d 15 -m POST \
  -H "Content-Type: application/json" \
  -b '{"email":"admin@test.com","password":"<ADMIN_SEED_PASSWORD>"}' \
  http://localhost:4000/api/auth/login
```

### 2. Task list (changed: now includes `myRating`)
```bash
TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"<ADMIN_SEED_PASSWORD>"}' | jq -r .token)

autocannon -c 10 -d 15 -H "Authorization: Bearer $TOKEN" http://localhost:4000/api/tasks
```

### 3. Admin all-tasks (changed: now includes the admin's `myRating`)
```bash
autocannon -c 10 -d 15 -H "Authorization: Bearer $TOKEN" http://localhost:4000/api/admin/tasks
```

### 4. Admin feedback list (new)
```bash
autocannon -c 10 -d 15 -H "Authorization: Bearer $TOKEN" http://localhost:4000/api/admin/feedback
```

### 5. Submit a rating (new write path)
```bash
autocannon -c 10 -d 15 -m PUT \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -b '{"rating":4}' \
  http://localhost:4000/api/tasks/<TASK_ID>/feedback
```
All requests upsert the same row. Expect 0 errors and no duplicate rows (unique per task and user).

## Analyze Results
- Compare p95 latency, req/sec and non-2xx counts against the targets.
- **Bottleneck check**: `/api/tasks` should be about as fast as in version 1. `myRating` is meant to be one batched query per list, not one query per task. If latency grows with task count, look for an N+1 pattern in `taskDataAccess.js`.
- `/api/admin/feedback` should use a single query with task title and user email included, not one lookup per row.
- Confirm the `Feedback` unique index on `(taskId, userId)` and the index on `userId` exist in the schema.
- Results are the `autocannon` console summaries.

## If Targets Are Missed
1. Review the Prisma queries for missing `include` or `select`, and for per-row lookups.
2. Confirm the indexes above exist.
3. Rerun the relevant command.

# Performance Test Instructions — Task Manager

## Scope Note

This is a Simple-workflow, small-scale internal task manager — not a system with published
high-throughput requirements. Performance testing here is intentionally lightweight: a basic
smoke-level load check to catch obvious regressions (e.g. an N+1 query in the admin
all-tasks endpoint), not a full capacity-planning exercise.

## Performance Targets (reasonable defaults for this scope)

- **Response Time**: < 300ms for 95% of requests under light load
- **Throughput**: comfortably handle 20 concurrent users (far beyond this app's expected
  real usage)
- **Error Rate**: 0% under the load described below

## Setup

### 1. Prepare Test Environment
Run both units locally exactly as in `build-instructions.md`'s "Running Both Units Together"
section, pointed at a disposable test database (not your manual-exploration one), and seed a
handful of tasks so list endpoints aren't measuring an empty table.

### 2. Install a Lightweight Load Tool
```bash
npm install -g autocannon
```

## Run Performance Tests

### 1. Login Endpoint (most traffic-sensitive — touches bcrypt + DB)
```bash
autocannon -c 10 -d 15 -m POST \
  -H "Content-Type: application/json" \
  -b '{"email":"admin@test.com","password":"<ADMIN_SEED_PASSWORD>"}' \
  http://localhost:4000/api/auth/login
```

### 2. Task List Endpoint (authenticated GET)
```bash
TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"<ADMIN_SEED_PASSWORD>"}' | jq -r .token)

autocannon -c 10 -d 15 \
  -H "Authorization: Bearer $TOKEN" \
  http://localhost:4000/api/tasks
```

### 3. Admin All-Tasks Endpoint (the one most likely to have an N+1 query, since it joins
   every task to its owner)
```bash
autocannon -c 10 -d 15 \
  -H "Authorization: Bearer $TOKEN" \
  http://localhost:4000/api/admin/tasks
```

## Analyze Performance Results
- **Response Time**: compare `autocannon`'s reported p95 latency against the < 300ms target
- **Throughput**: compare reported req/sec against a comfortable margin for 20 concurrent users
- **Error Rate**: `autocannon`'s summary reports non-2xx responses — must be 0 for this check
- **Bottlenecks**: if `/api/admin/tasks` is disproportionately slower than `/api/tasks`,
  check `taskDataAccess.js`'s admin query for an N+1 pattern (it should use a single
  Prisma `include`/join, not one query per task to fetch the owner)
- **Results Location**: `autocannon`'s console summary (no separate report file needed at
  this scope)

## Performance Optimization

If targets aren't met:
1. Check the Prisma query in the slow endpoint for missing `include`/`select` scoping
2. Confirm a database index exists on `Task.ownerId` (Prisma's relation fields are indexed
   by default — verify this wasn't overridden in `prisma/schema.prisma`)
3. Rerun the relevant `autocannon` command to validate the improvement

# Performance Test Instructions — Leave Management System

## Applicability Note

This is a Simple-workflow, single-tenant internal tool (SQLite-backed, no stated concurrent
user target in `specs.md`). Formal load/stress testing is **not required** for this scope —
this file defines a lightweight sanity check instead of a full performance test suite, so
that a baseline exists without over-investing documentation effort disproportionate to the
project's scale.

## Lightweight Performance Sanity Check

### Target
- **Response Time**: typical API calls (login, list leave requests, approve/reject) should
  respond in well under 200ms on local hardware, given SQLite and no network hop.
- **Concurrent Users**: not applicable at this scope — a handful of simultaneous
  manager/employee sessions is the realistic ceiling.

### How to Check
```bash
cd code/backend
npm start
```
```bash
# Time a representative authenticated read after logging in and capturing a token
time curl -s -H "Authorization: Bearer <token>" http://localhost:5000/api/leave-requests > /dev/null
```
- **Expected Output**: real time well under 1 second (typically single-digit milliseconds
  for this data scale).

### If Response Times Are Unexpectedly High
1. Confirm `better-sqlite3` (synchronous, in-process driver) is being used, not a remote DB.
2. Check for accidental N+1 query patterns in `src/repositories/` if the user/leave-request
   count has grown large in testing.
3. Re-run the timing check after any fix.

## Future Scale Note
If this system is later extended to a larger organization (hundreds of concurrent users),
revisit this file with real load-testing tooling (e.g. k6, autocannon) and concrete
throughput/error-rate targets — out of scope for the current Simple-workflow requirement.

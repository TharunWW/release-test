# Service Layer — Leave Management System

Per approved `app-architecture-plan.md` (Q2=A): a **dedicated service layer** sits between thin route handlers and the DataAccessComponent's repositories. Route handlers parse the HTTP request, call a service method, and format the response (including the standard JSON error envelope — see Q3 below and `component-dependency.md`).

## Request Flow Pattern

```
HTTP Request
   -> Route Handler (parses request, calls middleware: verifyToken, requireRole)
      -> Service (business rules, orchestration)
         -> Repository / DataAccessComponent (SQLite read/write)
      <- Service returns result or throws a typed AppError
   <- Route Handler formats success JSON or catches AppError -> error envelope
<- HTTP Response
```

## AuthService
**Orchestrates**: AuthComponent's routes.

| Method | Orchestration |
|---|---|
| `register(name, email, password)` | 1) `UserRepository.countAll()` to determine first-user bootstrap → role = Admin if count===0, else Employee. 2) Hash password (bcrypt). 3) `UserRepository.insert(...)`. 4) Issue JWT. |
| `login(email, password)` | 1) `UserRepository.findByEmail`. 2) Verify account is_active. 3) Compare password hash. 4) Issue JWT on success, else throw `AppError('UNAUTHORIZED', 401)`. |

## UserManagementService
**Orchestrates**: UserManagementComponent's routes (all require Admin role, enforced by route-level middleware before the service is called).

| Method | Orchestration |
|---|---|
| `listUsers()` | `UserRepository.findAll()`, map to UserDTO (exclude password_hash) |
| `createUser(name, email, password, role)` | Validate role is one of Employee/Manager/Admin; hash password; `UserRepository.insert` |
| `updateUser(userId, changes)` | `UserRepository.findById` (404 if missing); `UserRepository.update` |
| `deactivateUser(userId)` | `UserRepository.findById` (404 if missing); `UserRepository.update({is_active: false})` |

## LeaveRequestService
**Orchestrates**: LeaveRequestComponent's routes.

| Method | Orchestration |
|---|---|
| `createLeaveRequest(employeeId, startDate, endDate, reason)` | Validate required fields + `endDate >= startDate` (else `AppError('VALIDATION_ERROR', 400)`); `LeaveRequestRepository.insert({..., status: 'Pending'})` |
| `listMyLeaveRequests(employeeId)` | `LeaveRequestRepository.findByEmployeeId(employeeId)` |
| `listAllLeaveRequests()` | `LeaveRequestRepository.findAll()` — Manager/Admin only, enforced at route level |
| `approveLeaveRequest(requestId, managerComment)` | `LeaveRequestRepository.findById` (404 if missing); verify `status === 'Pending'` (else `AppError('CONFLICT', 409)`); `update({status: 'Approved', manager_comment})` |
| `rejectLeaveRequest(requestId, managerComment)` | Same as approve, with `status: 'Rejected'` |

## Cross-Cutting: Error Handling Service (per Q3=A)

A shared `AppError` class and an Express error-handling middleware implement the agreed JSON error envelope:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "endDate must not be before startDate" } }
```

| AppError code | HTTP status | Thrown by |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Any service on bad/missing input |
| `UNAUTHORIZED` | 401 | AuthService on bad credentials; verifyToken middleware on missing/invalid JWT |
| `FORBIDDEN` | 403 | requireRole middleware when caller's role isn't permitted |
| `NOT_FOUND` | 404 | Any service when a referenced id doesn't exist |
| `CONFLICT` | 409 | LeaveRequestService when acting on a non-Pending request |
| `INTERNAL_ERROR` | 500 | Unhandled errors (fallback) |

Every route handler is wrapped so that a thrown `AppError` (or any unexpected error, caught and mapped to `INTERNAL_ERROR`) is converted into the envelope above by a single shared Express error-handling middleware — services and route handlers never format error JSON themselves.

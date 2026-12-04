# Component Methods — Leave Management System

High-level method signatures per component. Detailed business rules (validation specifics, edge cases) are deferred to Functional Design.

## AuthComponent

| Method | Input | Output | Purpose |
|---|---|---|---|
| `register(name, email, password)` | name: string, email: string, password: string | `{ user: UserDTO, token: string }` | Create account; if this is the first user in the system, assign role=Admin, else role=Employee. Hashes password before storing. |
| `login(email, password)` | email: string, password: string | `{ user: UserDTO, token: string }` or 401 error | Verify credentials, issue JWT on success |
| `getCurrentUser(token)` | token: string (from request) | `UserDTO` | Return the authenticated user's profile from a valid JWT |
| `verifyToken(token)` *(middleware)* | token: string | decoded `{ userId, role }` or 401 error | Used by all protected routes to authenticate the caller |
| `requireRole(allowedRoles[])` *(middleware factory)* | allowedRoles: string[] | 403 error if caller's role not in list, else passthrough | Authorization gate reused across UserManagementComponent and LeaveRequestComponent routes |

## UserManagementComponent
*(all methods require Admin role via `requireRole(['Admin'])`)*

| Method | Input | Output | Purpose |
|---|---|---|---|
| `listUsers()` | — | `UserDTO[]` | Return all users (active and deactivated) |
| `createUser(name, email, password, role)` | name, email, password, role: 'Employee'\|'Manager'\|'Admin' | `UserDTO` | Admin-created account, role explicitly assigned |
| `updateUser(userId, changes)` | userId: string, changes: `{ name?, email?, role? }` | `UserDTO` | Edit user details and/or role |
| `deactivateUser(userId)` | userId: string | `UserDTO` (is_active=false) | Soft-disable login; historical leave records remain intact and visible |

## LeaveRequestComponent

| Method | Input | Output | Purpose |
|---|---|---|---|
| `createLeaveRequest(employeeId, startDate, endDate, reason)` | employeeId: string, startDate: date, endDate: date, reason: string | `LeaveRequestDTO` (status=Pending) | Employee submits a request; validates endDate >= startDate and required fields |
| `listMyLeaveRequests(employeeId)` | employeeId: string | `LeaveRequestDTO[]` | Employee's own requests, newest first |
| `listAllLeaveRequests()` | — | `LeaveRequestDTO[]` | All requests across all employees (Manager/Admin view) |
| `approveLeaveRequest(requestId, managerComment?)` | requestId: string, managerComment?: string | `LeaveRequestDTO` (status=Approved) | Manager approves a Pending request; rejects (409) if request isn't Pending |
| `rejectLeaveRequest(requestId, managerComment?)` | requestId: string, managerComment?: string | `LeaveRequestDTO` (status=Rejected) | Manager rejects a Pending request; rejects (409) if request isn't Pending |

## DataAccessComponent (Repositories)

| Method | Input | Output | Purpose |
|---|---|---|---|
| `UserRepository.findByEmail(email)` | email: string | `User` or null | Used by AuthComponent during registration/login |
| `UserRepository.findById(id)` | id: string | `User` or null | Used by AuthComponent/UserManagementComponent |
| `UserRepository.insert(user)` | user fields | `User` | Persist new user |
| `UserRepository.update(id, changes)` | id, changes | `User` | Persist edits/role change/deactivation |
| `UserRepository.findAll()` | — | `User[]` | All users |
| `UserRepository.countAll()` | — | `number` | Used by AuthComponent to detect "first user" during registration |
| `LeaveRequestRepository.insert(request)` | request fields | `LeaveRequest` | Persist new leave request |
| `LeaveRequestRepository.findByEmployeeId(employeeId)` | employeeId | `LeaveRequest[]` | Employee's own requests |
| `LeaveRequestRepository.findAll()` | — | `LeaveRequest[]` | All requests |
| `LeaveRequestRepository.findById(id)` | id | `LeaveRequest` or null | Used before approve/reject |
| `LeaveRequestRepository.update(id, changes)` | id, changes | `LeaveRequest` | Persist status change + comment |

## Frontend Components

| Component | Method | Purpose |
|---|---|---|
| AuthUI | `submitLogin(email, password)` | Calls AuthComponent `/api/auth/login`, stores JWT + role on success |
| AuthUI | `submitRegistration(name, email, password)` | Calls AuthComponent `/api/auth/register` |
| AdminUI | `loadUsers()` / `submitCreateUser(...)` / `submitEditUser(id, changes)` / `deactivateUser(id)` | Calls UserManagementComponent endpoints |
| EmployeeUI | `submitLeaveRequest(startDate, endDate, reason)` / `loadMyRequests()` | Calls LeaveRequestComponent endpoints (own scope) |
| ManagerUI | `loadAllRequests()` / `approveRequest(id, comment?)` / `rejectRequest(id, comment?)` | Calls LeaveRequestComponent endpoints (all scope + actions) |
| ApiClientComponent | `request(method, path, body?)` | Shared wrapper: attaches base URL + JWT header, parses JSON error envelope on failure |

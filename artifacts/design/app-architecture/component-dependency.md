# Component Dependency Matrix — Leave Management System

## Backend API (Unit 1) — Internal Dependencies

| Component | Depends On | Relationship |
|---|---|---|
| AuthComponent (routes) | AuthService | calls |
| AuthService | UserRepository (DataAccessComponent) | calls |
| UserManagementComponent (routes) | AuthComponent's `verifyToken` + `requireRole(['Admin'])` middleware | calls (authz gate before service) |
| UserManagementComponent (routes) | UserManagementService | calls |
| UserManagementService | UserRepository (DataAccessComponent) | calls |
| LeaveRequestComponent (routes) | AuthComponent's `verifyToken` + `requireRole([...])` middleware | calls (authz gate; Employee for create/list-own, Manager/Admin for list-all/approve/reject) |
| LeaveRequestComponent (routes) | LeaveRequestService | calls |
| LeaveRequestService | LeaveRequestRepository (DataAccessComponent) | calls |
| All route handlers | Shared error-handling middleware | calls (on thrown AppError) |

No circular dependencies. DataAccessComponent (repositories) has no outbound dependency on any other component — it is the lowest layer.

## Frontend Web App (Unit 2) — Internal Dependencies

| Component | Depends On | Relationship |
|---|---|---|
| AuthUI | ApiClientComponent | calls (login/register) |
| AdminUI | ApiClientComponent | calls (user management endpoints) |
| EmployeeUI | ApiClientComponent | calls (leave request endpoints, own scope) |
| ManagerUI | ApiClientComponent | calls (leave request endpoints, all scope + approve/reject) |
| AdminUI / EmployeeUI / ManagerUI | AuthUI (current user/role context) | reads (role-based rendering + route protection) |

No circular dependencies.

## Cross-Unit Dependency (Frontend → Backend)

| From | To | Type | Notes |
|---|---|---|---|
| ApiClientComponent (Frontend) | AuthComponent, UserManagementComponent, LeaveRequestComponent (Backend) | Runtime, REST over HTTP/JSON | Base URL via `REACT_APP_API_BASE_URL`; JWT attached as `Authorization: Bearer <token>` header; Backend enables CORS for the frontend's origin. Per `unit-of-work-dependency.md`, Backend API's REST contract must be finalized before Frontend Web App's calls are implemented. |

## Communication Pattern Summary

- **Backend internal**: synchronous in-process function calls (route → service → repository)
- **Frontend internal**: synchronous in-process calls (UI component → shared API client)
- **Cross-unit**: REST over HTTP/JSON, one-way runtime dependency (Frontend depends on Backend; Backend never calls Frontend)
- **Error propagation**: Backend formats all errors into the JSON error envelope (`{ error: { code, message } }`); ApiClientComponent is the single place on the frontend that parses this envelope and surfaces `code`/`message` to the calling UI component

## Data Flow — Example: Employee Submits a Leave Request

```
EmployeeUI (form submit)
  -> ApiClientComponent.request('POST', '/api/leave-requests', {startDate, endDate, reason})
     -> [HTTP/JSON, JWT header]
        -> LeaveRequestComponent route (verifyToken, requireRole(['Employee']))
           -> LeaveRequestService.createLeaveRequest(...)
              -> LeaveRequestRepository.insert(...) [SQLite]
           <- LeaveRequestDTO (status=Pending)
        <- 201 Created JSON
     <- ApiClientComponent resolves response
  <- EmployeeUI updates "my requests" list
```

## Data Flow — Example: Manager Approves a Request

```
ManagerUI (approve click)
  -> ApiClientComponent.request('PATCH', '/api/leave-requests/:id/approve', {managerComment?})
     -> LeaveRequestComponent route (verifyToken, requireRole(['Manager','Admin']))
        -> LeaveRequestService.approveLeaveRequest(id, comment)
           -> LeaveRequestRepository.findById(id) -> status check (Pending?)
           -> LeaveRequestRepository.update(id, {status:'Approved', manager_comment}) [SQLite]
        <- LeaveRequestDTO (status=Approved)
     <- 200 OK JSON  (or 409 CONFLICT envelope if not Pending)
  <- ManagerUI refreshes the list
```

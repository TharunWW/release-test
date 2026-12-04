# Domain Entities — Backend API

Technology-agnostic domain model for the Leave Management System's Backend API unit. Builds on `app-architecture/components.md` (DataAccessComponent) and `component-methods.md` (Repositories).

## Entity: User

| Field | Type | Constraints |
|---|---|---|
| `id` | string (UUID) | Primary key, generated server-side on insert |
| `name` | string | Required, 1–100 characters |
| `email` | string | Required, unique (case-insensitive), valid email format |
| `password_hash` | string | Required, bcrypt hash — never the raw password, never returned in any API response |
| `role` | enum: `Admin` \| `Manager` \| `Employee` | Required. Set to `Admin` automatically for the first registered user (see Business Rules BR-U1); defaults to `Employee` otherwise unless explicitly set by an Admin via `createUser`/`updateUser` |
| `is_active` | boolean | Required, defaults `true`. Set `false` by Admin deactivation (FR-8); a deactivated user cannot authenticate (FR-9) but their historical `LeaveRequest` rows are preserved and remain visible |
| `created_at` | datetime (ISO 8601) | Required, set server-side on insert |
| `updated_at` | datetime (ISO 8601) | Required, updated server-side on every edit |

**Relationships**: One `User` (role = Employee or Manager, in practice any role can submit a request) has many `LeaveRequest` rows via `LeaveRequest.employee_id`. There is no Manager-to-Employee assignment (flat model, per specs.md §2) — any user with role `Manager` can act on any `LeaveRequest`.

**UserDTO (API-facing shape — excludes `password_hash`)**:
```json
{ "id": "string", "name": "string", "email": "string", "role": "Admin|Manager|Employee", "is_active": true, "created_at": "ISO8601", "updated_at": "ISO8601" }
```

---

## Entity: LeaveRequest

| Field | Type | Constraints |
|---|---|---|
| `id` | string (UUID) | Primary key, generated server-side on insert |
| `employee_id` | string (FK → User.id) | Required. The user who submitted the request — always the authenticated caller at creation time, never client-suppliable as someone else's id |
| `start_date` | date (ISO 8601, `YYYY-MM-DD`) | Required. Must not be before today at submission time (BR-L2) |
| `end_date` | date (ISO 8601, `YYYY-MM-DD`) | Required. Must be `>= start_date` (BR-L1) |
| `reason` | string | Required, 1–500 characters |
| `status` | enum: `Pending` \| `Approved` \| `Rejected` | Required, defaults `Pending` on creation. One-way transition only — see BR-L5 |
| `manager_comment` | string \| null | Optional. Settable only when a Manager approves/rejects (FR-16); null while `Pending` |
| `created_at` | datetime (ISO 8601) | Required, set server-side on insert |
| `updated_at` | datetime (ISO 8601) | Required, updated server-side on status change |

**LeaveRequestDTO (API-facing shape)**:
```json
{ "id": "string", "employee_id": "string", "start_date": "YYYY-MM-DD", "end_date": "YYYY-MM-DD", "reason": "string", "status": "Pending|Approved|Rejected", "manager_comment": "string|null", "created_at": "ISO8601", "updated_at": "ISO8601" }
```

**Note (per specs.md FR-11)**: Leave is tracked as a single generic type — there is no `leave_type` field and no balance/quota entity in this version.

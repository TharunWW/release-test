# Domain Entities — Frontend Web App

The Frontend Web App owns no persistence — these are the client-side data shapes it consumes from the Backend API (mirroring `backend-api/functional-design/domain-entities.md`) plus local UI/form state models.

## Consumed Entity: UserDTO (read-only from the Frontend's perspective)

| Field | Type | Notes |
|---|---|---|
| `id` | string | Used as React key / route param for edit actions |
| `name` | string | Displayed in user list, profile |
| `email` | string | Displayed in user list; used as login identifier |
| `role` | `'Admin' \| 'Manager' \| 'Employee'` | Drives role-based rendering (AuthUI → route guards) and the role `<select>` in AdminUI's create/edit forms |
| `is_active` | boolean | Drives "Deactivate" vs. "Deactivated" button state in AdminUI's user list |
| `created_at`, `updated_at` | ISO 8601 string | Displayed as-is (formatted client-side) where shown |

## Consumed Entity: LeaveRequestDTO (read-only, plus create payload)

| Field | Type | Notes |
|---|---|---|
| `id` | string | React key; used in approve/reject action calls |
| `employee_id` | string | Used in ManagerUI's all-requests list to show which employee submitted it (joined against a users lookup if available, else shown as id) |
| `start_date`, `end_date` | `YYYY-MM-DD` string | Rendered via native `<input type="date">` (Q2=A) both for display-as-value and for the submission form |
| `reason` | string | Textarea in EmployeeUI's submission form; displayed in both EmployeeUI and ManagerUI lists |
| `status` | `'Pending' \| 'Approved' \| 'Rejected'` | Drives the status badge color (semantic color system — success/warning/error) and whether ManagerUI shows action buttons (only for `Pending`) |
| `manager_comment` | `string \| null` | Shown in EmployeeUI's "my requests" list once set; editable only in ManagerUI's approve/reject action (optional textarea) |

## Local State Models

### AuthState (held in a top-level context/provider, consumed by ApiClientComponent and all route guards)
```ts
{ token: string | null, user: UserDTO | null, isAuthenticated: boolean }
```
Persisted to `localStorage` (token only) so a page refresh doesn't force re-login within the 24h JWT expiry window.

### LeaveRequestFormState (EmployeeUI submission form)
```ts
{ startDate: string, endDate: string, reason: string, submitting: boolean, error: string | null }
```

### UserFormState (AdminUI create/edit form)
```ts
{ name: string, email: string, password: string /* create only */, role: 'Employee'|'Manager'|'Admin', submitting: boolean, error: string | null }
```

### ApproveRejectState (ManagerUI inline action state, per row)
```ts
{ requestId: string, comment: string, submitting: boolean, error: string | null }
```

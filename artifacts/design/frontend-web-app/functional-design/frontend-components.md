# Frontend Components — Frontend Web App

Component hierarchy, props/state, interaction flows, validation, API integration, and styling approach — per the approved `design/plans/frontend-web-app-functional-design-plan.md` (Q1=A Tailwind, Q2=A native date input, Q3=A no pagination).

## Styling Approach (Build must follow this for every screen)

- **Tailwind CSS** utility framework for all styling — no unstyled HTML, no ad-hoc inline-style-only components (per the Enterprise UI Baseline).
- **Type scale**: `text-2xl font-semibold` for page titles, `text-lg font-medium` for section headers, `text-sm` for secondary/meta text, `text-base` for body.
- **Color system**: a primary accent (`indigo-600`/`indigo-700` for primary actions), neutral grays (`gray-50`…`gray-900`) for backgrounds/text/borders, and semantic colors for status badges — `green-100`/`green-800` (Approved/success), `amber-100`/`amber-800` (Pending/warning), `red-100`/`red-800` (Rejected/error).
- **Spacing/layout**: consistent `p-4`/`p-6` card padding, `space-y-4` stacked form fields, max-width centered page containers (`max-w-4xl mx-auto`), generous whitespace — never edge-to-edge.
- **Interactive states**: every button has distinct `hover:`, `focus-visible:` (ring), and `disabled:opacity-50 disabled:cursor-not-allowed` states. Primary actions are solid-filled (`bg-indigo-600 text-white`); secondary/cancel actions are outlined/ghost (`border border-gray-300 text-gray-700`); destructive actions (deactivate, reject) use the red palette.
- **Cards/structure**: lists render as a bordered/shadowed card (`rounded-lg border border-gray-200 shadow-sm`) containing a table, not a bare unstyled `<table>`.
- **Empty/loading/error states**: every list (users, my-requests, all-requests) has a designed empty state (icon + short copy, e.g. "No leave requests yet"), a skeleton/spinner while loading, and a visually distinct error banner (red background panel, not bare red text) on fetch failure.
- **Icons**: a small icon set (e.g. `lucide-react`) used for status badges (check/clock/x), nav items, and primary actions (plus/edit/trash) — not a pure-text UI.

## Component Hierarchy

```
App
├── AuthProvider (holds AuthState context)
│   └── Router
│       ├── /login, /register → AuthUI
│       └── ProtectedLayout (nav bar showing role + logout)
│           ├── /admin/users → AdminUI (role: Admin only)
│           ├── /my-requests → EmployeeUI (any authenticated role)
│           └── /all-requests → ManagerUI (role: Manager, Admin)
└── ApiClientComponent (not rendered — shared module imported by all of the above)
```

## AuthUI

**Props/State**: no props (top-level route); local state = `LoginFormState { email, password, submitting, error }` or `RegisterFormState { name, email, password, submitting, error }`.

**Interaction flow**: form submit → client validation (FE-BR1 on register) → `ApiClientComponent.request` → success updates `AuthState` + redirects; failure sets `error` and re-enables the form.

**API integration**: `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me` (on app load, via `AuthProvider`).

## AdminUI

**Sub-components**: `UserList`, `UserFormModal` (create/edit, shared).

**Props/State**: `UserList` holds `{ users: UserDTO[], loading, error }`; `UserFormModal` holds `UserFormState` (see domain-entities.md) plus a `mode: 'create'|'edit'` prop and `initialValues?: UserDTO`.

**Interaction flow**: list loads on mount → "Create User" button opens `UserFormModal` in create mode → submit validates (FE-BR1, FE-BR3) and posts → modal closes and list refreshes on success. Each row's "Edit" opens the same modal pre-filled (edit mode, `password` field omitted). "Deactivate" triggers an inline confirm, then the deactivate call; row updates in place (FE-BR6). **No pagination** (Q3=A) — full list rendered, scrollable within its card if long.

**API integration**: `GET /api/users`, `POST /api/users`, `PUT /api/users/:id`, `PATCH /api/users/:id/deactivate`.

## EmployeeUI

**Sub-components**: `LeaveRequestForm`, `MyRequestsList`.

**Props/State**: `LeaveRequestForm` holds `LeaveRequestFormState`; `MyRequestsList` holds `{ requests: LeaveRequestDTO[], loading, error }`.

**Interaction flow**: form uses native `<input type="date">` for `startDate`/`endDate` (Q2=A) with `min` set to today on `startDate`; `reason` is a `<textarea>`; client validation per FE-BR2 disables Submit until valid. On success, form clears and the list (no pagination, Q3=A) prepends the new `Pending` row with its status badge.

**API integration**: `POST /api/leave-requests`, `GET /api/leave-requests`.

## ManagerUI

**Sub-components**: `AllRequestsList`, `ApproveRejectControl` (per-row, shown only when `status === 'Pending'` per FE-BR5).

**Props/State**: `AllRequestsList` holds `{ requests: LeaveRequestDTO[], loading, error }`; `ApproveRejectControl` holds `ApproveRejectState` (per-row, keyed by `requestId`).

**Interaction flow**: list loads on mount, no pagination (Q3=A), newest first. Each `Pending` row shows an optional comment input plus "Approve"/"Reject" buttons (primary/destructive styling respectively). On action success, the row updates in place and its controls disappear (FE-BR5); on a `409 CONFLICT` (another Manager already acted), the row is re-fetched to show the real current state and an inline notice is shown.

**API integration**: `GET /api/leave-requests`, `PATCH /api/leave-requests/:id/approve`, `PATCH /api/leave-requests/:id/reject`.

## ApiClientComponent (shared, not a screen)

- Wraps `fetch` with `REACT_APP_API_BASE_URL` + `Authorization: Bearer <token>` header (from `AuthState`).
- Parses the JSON error envelope on non-2xx responses (FE-BR7); throws a typed client error the calling component's `catch` block reads `.message` from.
- On any `401` (outside of the login/register calls themselves), clears `AuthState` and triggers a redirect to `/login`.

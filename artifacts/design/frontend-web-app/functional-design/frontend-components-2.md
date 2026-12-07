# Frontend Components — Frontend Web App (Version 2)

React SPA, React Context for auth (Q3=A). **[v2]** marks feedback additions.

## Component Hierarchy
```
App
├── AuthProvider (AuthContext)
├── Routes
│   ├── LoginPage
│   ├── RegisterPage
│   ├── ProtectedRoute
│   │   ├── TaskDashboardPage
│   │   │   ├── TaskForm
│   │   │   └── TaskList
│   │   │       └── TaskItem
│   │   │           └── RatingControl            [v2]
│   │   └── RoleGuard (admin)
│   │       └── AdminPanelPage
│   │           ├── UserList
│   │           ├── AllTasksList
│   │           │   └── RatingControl            [v2]
│   │           └── AllFeedbackList              [v2]
└── Shared: NavBar, ConfirmDialog, EmptyState, ErrorBanner, Spinner
```

## Components: props and state

| Component | Props | State | Notes |
|---|---|---|---|
| AuthProvider | children | token, user | exposes `login`, `register`, `logout`, `isAuthenticated`, `role` |
| LoginPage / RegisterPage | — | form values, submitting, error | validation per FR-01..FR-03 |
| TaskDashboardPage | — | tasks list state | `loadTasks`, hosts form and list |
| TaskForm | `initialValues?`, `onSubmit`, `onCancel?` | values, errors | title required |
| TaskList | `tasks`, `onEdit`, `onDelete`, `onRated` | — | empty state "No tasks yet" |
| TaskItem | `task`, handlers | — | shows title, description, `RatingControl` **[v2]** |
| **RatingControl [v2]** | `taskId`, `value` (1–5 \| null), `onSaved(rating)` | hover, saving, savedFlash, error | five-star input; `PUT /api/tasks/:taskId/feedback`; keyboard accessible (radio group semantics, arrow keys), `aria-label` per star; "Not rated yet" when null |
| AdminPanelPage | — | active tab | tabs: Users, All Tasks, Feedback **[v2]** |
| UserList | — | users list state | role select, delete with confirm |
| AllTasksList | — | tasks list state | owner column; `RatingControl` per row **[v2]** |
| **AllFeedbackList [v2]** | — | feedback list state | read-only table: Task, User, Rating (stars), Date; empty state "No feedback yet" |
| ConfirmDialog | `title`, `message`, `onConfirm`, `onCancel` | — | delete confirmations mention cascaded feedback **[v2]** |

## User interaction flows
- **Rate**: click star → optimistic update → save → "Saved" or revert with error (F4).
- **Change rating**: click a different star; same flow.
- **Admin views feedback**: open Feedback tab → fetch → read-only table or empty state.

## Form validation rules
- Auth: FR-01. Task: FR-04. Rating: integer 1–5 only via star click (FR-09); no free-text input.

## API integration points
| Component | Endpoint |
|---|---|
| LoginPage / RegisterPage | `POST /api/auth/login`, `POST /api/auth/register` |
| TaskDashboardPage / TaskForm / TaskItem | `GET/POST /api/tasks`, `PUT/DELETE /api/tasks/:id` |
| RatingControl **[v2]** | `PUT /api/tasks/:taskId/feedback` (read of own rating comes from `myRating` in task lists; `GET /api/tasks/:taskId/feedback` available if needed) |
| UserList | `GET /api/admin/users`, `PATCH /api/admin/users/:id/role`, `DELETE /api/admin/users/:id` |
| AllTasksList | `GET /api/admin/tasks` |
| AllFeedbackList **[v2]** | `GET /api/admin/feedback` |

All calls go through `ApiClient` using `REACT_APP_API_BASE_URL`, with literal paths exactly as above (backend routes are registered at these paths).

## Styling approach
- Tailwind CSS utility framework applied consistently across all screens (no mixing with inline styles).
- Type scale: page title / section heading / body / secondary text; neutral grey scale, one indigo primary accent, semantic green/amber/red for success/warning/error.
- Cards with borders and subtle elevation; generous spacing; responsive layout.
- Primary actions filled, secondary outlined, destructive red; visible hover/focus/disabled states.
- Star rating uses amber filled/outlined star icons with hover preview and focus ring; saving shows a subtle spinner, "Saved" a green check.
- Designed empty states ("No tasks yet", "No feedback yet"), loading skeletons/spinners, and distinct error banners with retry.

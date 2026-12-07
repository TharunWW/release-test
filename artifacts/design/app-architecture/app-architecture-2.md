# Application Architecture — Task Manager Web App (Consolidated, Version 2)

**Status**: Version 2 · Consolidates `components-2.md`, `component-methods-2.md`, `services-2.md`, `component-dependency-2.md`. Adds the per-task feedback system to the v1 architecture.

## Architectural Style
Simple layered monolith per unit (approved Q5=A, unchanged):
- **Backend API** (`code/backend/`): 2-layer REST API. Controllers call Prisma-based data-access modules directly, with no separate service layer (Q1=B, Q2=A).
- **Frontend Web App** (`code/frontend/`): Component-based React SPA using Context + hooks (Q3=A), calling the backend via a thin `ApiClient`.
- Units communicate only via REST/JSON over HTTP (no shared code), per `inception/units/unit-of-work-dependency-2.md`.
- Direct synchronous calls only, no event bus (Q4=A).

## System Diagram (text form)

```
                         +--------------------------+
                         |   Frontend Web App       |
                         |   (React SPA)            |
                         |                          |
                         |  Pages: Login/Register,  |
                         |  TaskDashboard, AdminPanel|
                         |  RatingControl (v2)      |
                         |  AllFeedbackList (v2)    |
                         |                          |
                         |  AuthContext -> ApiClient|
                         +------------+-------------+
                                      |
                                      | REST/JSON over HTTP
                                      | (REACT_APP_API_BASE_URL)
                                      v
                         +--------------------------+
                         |     Backend API          |
                         |   (Node.js / Express)    |
                         |                          |
                         |  AuthMiddleware          |
                         |  RoleMiddleware          |
                         |                          |
                         |  AuthController          |
                         |  TaskController          |
                         |  FeedbackController (v2) |
                         |  AdminController         |
                         |                          |
                         |  PasswordHasher          |
                         |  TokenService (JWT)      |
                         |  AdminSeeder             |
                         |                          |
                         |  UserDataAccess          |
                         |  TaskDataAccess          |
                         |  FeedbackDataAccess (v2) |
                         +------------+-------------+
                                      |
                                      v
                         +--------------------------+
                         |      PostgreSQL          |
                         | User, Task, Feedback (v2)|
                         +--------------------------+
```

## What Changed in Version 2
| Area | Change |
|---|---|
| Data | New `Feedback` entity: rating 1–5, unique per (task, user); cascades from `Task` and `User` |
| Backend components | New `FeedbackController`, `FeedbackDataAccess`; `AdminController` gains `listAllFeedback`; task list queries return `myRating` |
| Backend endpoints | `PUT /api/tasks/:taskId/feedback`, `GET /api/tasks/:taskId/feedback`, `GET /api/admin/feedback` |
| Frontend components | New `RatingControl` (in `TaskItem` and admin `AllTasksList`) and `AllFeedbackList` (in `AdminPanelPage`) |
| Services layer | Still none (Q1=B); feedback orchestration is inside `FeedbackController` |
| Unchanged | Auth, task CRUD, role management, seeding, middleware, `ApiClient`, `AuthContext`, guards |

## Components Summary
See `components-2.md`. Backend: `AuthController`, `TaskController`, `FeedbackController`, `AdminController`, `AuthMiddleware`, `RoleMiddleware`, `PasswordHasher`, `TokenService`, `UserDataAccess`, `TaskDataAccess`, `FeedbackDataAccess`, `AdminSeeder`. Frontend: `AuthContext`, `ApiClient`, `LoginPage`, `RegisterPage`, `TaskDashboardPage`, `TaskList`/`TaskItem`/`TaskForm`, `RatingControl`, `AdminPanelPage`, `UserList`/`AllTasksList`/`AllFeedbackList`, `ProtectedRoute`/`RoleGuard`.

## Methods Summary
See `component-methods-2.md`. Detailed rules and validation are in Functional Design.

## Services / Orchestration Summary
See `services-2.md`. Feedback submission is validate → find task → authorize → upsert, all inside `FeedbackController`. Cascades happen at the DB layer.

## Dependency Summary
See `component-dependency-2.md` for matrices, flows and the new cross-unit contract paths.

## Authorization Summary (feedback)
- Authenticated users only (`AuthMiddleware`).
- Regular user: rate/view own feedback on tasks they own. Admin: rate/view own feedback on any task.
- `GET /api/admin/feedback` is admin-only (`RoleMiddleware`). Enforced server-side.

## Traceability to Requirements
- Auth (US-01, US-02) → `AuthController`, `PasswordHasher`, `TokenService`, `UserDataAccess`, frontend `AuthContext`/`LoginPage`/`RegisterPage`.
- Task management (US-03–US-06) → `TaskController`, `TaskDataAccess`, frontend `TaskDashboardPage`/`TaskForm`/`TaskList`.
- Admin management (US-07–US-10) → `AdminController`, `RoleMiddleware`, `UserDataAccess`, `TaskDataAccess`, frontend `AdminPanelPage`/`UserList`/`AllTasksList`.
- **[v2]** Rate a task (US-11) → `FeedbackController`, `FeedbackDataAccess`, frontend `RatingControl`.
- **[v2]** View and edit my feedback (US-12) → `FeedbackController.getMyFeedback`/`submitFeedback`, `myRating` in task lists, `RatingControl`.
- **[v2]** Admin view all feedback (US-13) → `AdminController.listAllFeedback`, `FeedbackDataAccess.findAllWithDetails`, `AllFeedbackList`.
- Cascades (US-06, US-10 updates) → Prisma `onDelete: Cascade` on `Feedback.taskId` and `Feedback.userId`.
- Seeded admin (`specs-2.md` §5) → `AdminSeeder`.

## Open Items Carried Forward
- Exact `Feedback` schema, rating validation and cascade rules are defined in Functional Design (domain-entities / business-rules).
- Schema sync for the new `Feedback` table at deploy is handled in Infrastructure Design / Release for v2.

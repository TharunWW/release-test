# Services — Task Manager Web App (Version 2)

Per the approved architecture decisions (Q1=B: no dedicated backend service layer; Q5=A: simple layered monolith per unit), this project does **not** introduce a separate backend service-orchestration layer. Version 2 keeps that decision: the feedback feature is small enough to be orchestrated inside its controller. Orchestration lives in controller methods that call data-access modules directly.

## Backend "orchestration points" (within controllers, not a separate layer)

### AuthController — orchestrates registration/login
- Register: `PasswordHasher` then `UserDataAccess`. Login: `PasswordHasher` + `UserDataAccess` + `TokenService`. (Unchanged.)

### AdminController — orchestrates cascading user deletion and admin reads
- `UserDataAccess.deleteById` cascades the user's `Task` records **and, in v2, their `Feedback` records** at the DB layer (Prisma `onDelete: Cascade`); the controller does not delete them manually.
- `UserDataAccess.updateRole` is a single call.
- **[v2]** `listAllFeedback` calls `FeedbackDataAccess.findAllWithDetails()` only. It is a read-only pass-through.

### FeedbackController — orchestrates feedback submission **[v2]**
Submission is a short sequence inside `submitFeedback`:
1. Validate `rating` is an integer 1–5, else `400`.
2. `TaskDataAccess.findById(taskId)`: `404` if absent.
3. Authorize: if `req.user.role !== 'admin'` and `task.ownerId !== req.user.id`, return `403`.
4. `FeedbackDataAccess.upsert({ taskId, userId: req.user.id, rating })`, which creates the entry or edits the existing one.

`getMyFeedback` follows steps 2 and 3, then `FeedbackDataAccess.findByTaskAndUser`.

### TaskController — task deletion cascade **[v2]**
- `TaskDataAccess.deleteById` cascades the task's `Feedback` at the DB layer. No extra orchestration in the controller.

### AdminSeeder — startup orchestration
- Unchanged: idempotent seed of `admin@test.com` via `PasswordHasher` + `UserDataAccess`.

## Frontend "service" — the API client layer
`ApiClient` remains the single integration point with the Backend API. `RatingControl` and `AllFeedbackList` call it rather than using `fetch`/`axios` directly. `AuthContext` orchestrates session state on top of `ApiClient` (Q3=A).

## Why no additional service layer was introduced
The feedback domain adds one entity with one upsert and one list query. A service layer would add indirection without benefit at this scope (Q1=B, Q5=A stand). Revisit only if feedback grows (comments, moderation, aggregation).

# Business Logic Model — Frontend Web App (Version 2)

Technology-agnostic client-side flows. Additions for version 2 are marked **[v2]**. Backend contracts are defined in the Backend API `business-logic-model-2.md`.

## F1. Register / Login (US-01, US-02)
1. User submits email + password.
2. Client validates (email format, password non-empty) before calling the API.
3. `POST /api/auth/register` or `/login`. On success store `{ token, user }` in AuthContext (and persistent storage) and navigate to the task dashboard.
4. On 400/401/409 show the server's message inline; on login failure show one generic message.

## F2. Session handling
- Every API call attaches `Authorization: Bearer <token>`.
- Any 401 response clears the session and redirects to login.
- Role (`user`/`admin`) from the stored user decides whether the Admin Panel is reachable.

## F3. Task dashboard (US-03–US-06)
1. On load: `GET /api/tasks` → list of `{ id, title, description, myRating }` **[v2: `myRating` 1–5 or null]**.
2. Empty list → "No tasks yet" empty state.
3. Create: submit form → `POST /api/tasks` → refresh list.
4. Edit: inline form → `PUT /api/tasks/:id` → refresh list.
5. Delete: confirm dialog → `DELETE /api/tasks/:id` → refresh list. **[v2]** Confirmation text notes that feedback on the task is also removed.

## F4. Rate a task **[v2]** (US-11, US-12)
1. Each task item shows a `RatingControl` with five stars; filled stars = `myRating`, or a "Not rated yet" label when null.
2. User selects star N (1–5):
   - Optimistically show N, mark control as saving.
   - `PUT /api/tasks/:taskId/feedback` with `{ rating: N }`.
   - On 200: keep N, show "Saved" briefly, update `myRating` in list state.
   - On error (400/403/404/network): revert to the previous value and show an inline error. On 404 also refresh the task list (task was deleted elsewhere).
3. Selecting the same star again simply resubmits (idempotent); no "clear rating" action exists.
4. The control only ever displays and edits the caller's own rating; other users' feedback is never fetched here.

## F5. Admin panel (US-07–US-10, US-13)
1. Reachable only if role is admin (route guard); non-admins are redirected to the dashboard.
2. Users tab: `GET /api/admin/users`; change role via `PATCH /api/admin/users/:id/role`; delete via confirm → `DELETE /api/admin/users/:id`. **[v2]** Delete confirmation states that the user's tasks and feedback are removed.
3. All Tasks tab: `GET /api/admin/tasks` (includes owner email and **[v2]** the admin's own `myRating`); admin can rate any task through `RatingControl`.
4. **[v2]** Feedback tab: `GET /api/admin/feedback` → read-only table (task title, user email, rating, date), newest first. Empty → "No feedback yet" empty state. No filters, sorting controls, or delete/moderation actions.
5. After a role change or user deletion, reload users (and all tasks / feedback, since cascades may have changed them).

## F6. Error and loading handling
- Every data fetch has loading, error (with retry), and empty states.
- Network failure shows a generic "Can't reach the server" message with retry.

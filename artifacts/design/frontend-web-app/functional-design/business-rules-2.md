# Business Rules — Frontend Web App (Version 2)

Client-side rules. The server remains the authority for all validation and authorization; these rules provide fast feedback and correct UI gating. **[v2]** marks feedback additions.

| ID | Rule |
|---|---|
| FR-01 | Email must be well-formed and non-empty; password must be non-empty before submitting register/login. |
| FR-02 | Login failures display a single generic message; never indicate which field was wrong. |
| FR-03 | The Admin role can never be chosen at registration; the register form has no role field. |
| FR-04 | Task title is required (trimmed, non-empty) on create and edit; description is optional. |
| FR-05 | Deleting a task or a user requires an explicit confirmation step. |
| FR-06 | Any 401 response ends the session and redirects to login. |
| FR-07 | The Admin Panel and its navigation entry are shown only when role = admin; non-admins hitting its route are redirected. |
| FR-08 | The task dashboard only shows the tasks returned by the server for the caller; no client-side cross-user data. |
| FR-09 **[v2]** | A rating is an integer 1–5 chosen by clicking a star; no other input (no text, no comment field) exists. |
| FR-10 **[v2]** | A task with `myRating = null` shows "Not rated yet"; otherwise the stars show the saved value. |
| FR-11 **[v2]** | A failed rating save reverts the control to its prior value and shows an inline error; success is shown as a brief "Saved" indication. |
| FR-12 **[v2]** | Only one rating request per task may be in flight; the control is disabled while saving. |
| FR-13 **[v2]** | `RatingControl` shows/edits only the caller's own rating; admins rate any task from All Tasks, regular users only their own tasks (the server enforces this). |
| FR-14 **[v2]** | The admin Feedback view is read-only: no filter, sort, edit, or delete controls. |
| FR-15 **[v2]** | Feedback dates are displayed in the user's locale (date and time of last update). |
| FR-16 **[v2]** | After deleting a task or user, lists reload so cascaded feedback disappears from view. |

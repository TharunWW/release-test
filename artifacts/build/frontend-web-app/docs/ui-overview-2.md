# UI Overview — Frontend Web App (Version 2)

Version 2 adds per-task star ratings and a read-only admin feedback view. Everything from
version 1 (auth, task dashboard, admin users/tasks) is unchanged except where noted.

Styling: Tailwind CSS, indigo accent, amber stars, designed empty/loading/error states.

## Screens

| Screen | Route | v2 change |
|---|---|---|
| Login / Register | `/login`, `/register` | none |
| My Tasks | `/` | each task shows a `RatingControl`; delete confirmation mentions feedback removal |
| Admin Panel | `/admin` | three tabs: Users, All Tasks, Feedback |

## New and changed components

| Component | Status | Behaviour |
|---|---|---|
| `RatingControl` | New | Five amber stars with hover and focus states. Label reads "Your rating: N/5" or "Not rated yet". Click saves via `PUT /api/tasks/:taskId/feedback { rating }`. Optimistic update, reverts with an inline error on failure. |
| `TaskItem` | Modified | Renders `RatingControl` with `task.myRating`. |
| `TaskDashboardPage` | Modified | Delete confirmation says the task's feedback is removed too. |
| `AllFeedbackList` | New | Read-only table: task, user, 1–5 stars, date. Spinner, error banner and "No feedback yet" empty state. No filters, delete or edit. Calls `GET /api/admin/feedback`. |
| `AdminPanelPage` | Modified | Users / All Tasks / Feedback tabs. Reloads all lists after a user delete (cascade removes tasks and feedback). |
| `UserList` | Modified | Delete-user confirmation mentions removal of tasks and feedback. |
| `AllTasksList` | Modified | Shows the admin's own `RatingControl`; admins can rate any task. |

## States

- **Rating:** unrated, rated, saving (optimistic), failed (reverted with inline error)
- **Feedback tab:** loading, error, empty, populated

## Stories

US-11 Rate a Task, US-12 View and Edit My Feedback, US-13 View All Feedback; confirmation
text updates for US-06 and US-10.

## Verification status

Not rendered or run during Code Generation, so the visual self-check and tests are left to
the Build and Test instructions and the Verify phase.

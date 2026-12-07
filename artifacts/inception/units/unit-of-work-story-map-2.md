# Unit of Work Story Map — Task Manager Web App (Version 2)

Maps all 13 approved user stories (US-01 to US-13) to the two units of work. Most stories need work in **both** units (backend endpoint + frontend UI). Rows marked (v2) are new or changed in version 2.

| Story ID | Title | Backend API | Frontend Web App |
|---|---|---|---|
| US-01 | Register | ✅ Register endpoint, uniqueness check, password hashing, default role=User | ✅ Registration form |
| US-02 | Login | ✅ Login endpoint, credential check, JWT/session issuance, seeded admin first-login handling | ✅ Login form, session/token storage, role-based UI routing |
| US-03 | Create Task | ✅ Create-task endpoint, owner assignment, title validation | ✅ Create-task form, add to list on success |
| US-04 | View My Tasks | ✅ List-own-tasks endpoint, scoped to authenticated user | ✅ Task list view, empty-state UI |
| US-05 | Edit My Task | ✅ Edit-task endpoint, ownership check, validation | ✅ Edit-task form, inline update |
| US-06 | Delete My Task (updated v2) | ✅ Delete-task endpoint, ownership check, **cascade-delete the task's feedback** | ✅ Delete action with confirmation dialog |
| US-07 | View All Users | ✅ Admin-only list-users endpoint, role gate | ✅ Admin panel — users list view |
| US-08 | View All Tasks | ✅ Admin-only list-all-tasks endpoint, role gate | ✅ Admin panel — all-tasks view |
| US-09 | Change User Role | ✅ Admin-only change-role endpoint, role gate | ✅ Admin panel — role change control |
| US-10 | Delete User (updated v2) | ✅ Admin-only delete-user endpoint, cascade-delete owned tasks **and feedback submitted by the user**, role gate | ✅ Admin panel — delete-user action with confirmation dialog (mentions feedback) |
| US-11 | Rate a Task (v2) | ✅ Submit/update rating endpoint (upsert per user+task), 1-5 whole-number validation, view-access check | ✅ 1-5 star rating control on a task, validation/error display |
| US-12 | View and Edit My Feedback (v2) | ✅ Get-own-rating endpoint scoped to caller; update via the same upsert | ✅ Shows current rating or "not rated yet"; changing the rating updates it |
| US-13 | View All Feedback (v2) | ✅ Admin-only list-all-feedback endpoint (task, user, rating, date), role gate | ✅ Admin panel — read-only Feedback view with empty state |

## Coverage Check
- All 13 stories (US-01 to US-13) are mapped. ✅
- No gaps: every story has at least one unit responsible; most need coordinated work in both units.
- Admin's personal task management (US-03 to US-06) uses the same task endpoints and UI as users. Admin rating of any task (US-11/US-12) uses the same feedback endpoints, with the view-access check allowing admins to view any task.

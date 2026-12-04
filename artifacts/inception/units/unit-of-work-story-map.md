# Unit of Work Story Map — Task Manager Web App

Maps all 10 approved user stories (US-01 through US-10) to the two units of work. Most stories require work in **both** units (backend endpoint + frontend UI), since this is a full-stack feature set.

| Story ID | Title | Backend API | Frontend Web App |
|---|---|---|---|
| US-01 | Register | ✅ Register endpoint, uniqueness check, password hashing, default role=User | ✅ Registration form |
| US-02 | Login | ✅ Login endpoint, credential check, JWT/session issuance, seeded admin first-login handling | ✅ Login form, session/token storage, role-based UI routing |
| US-03 | Create Task | ✅ Create-task endpoint, owner assignment, title validation | ✅ Create-task form, add to list on success |
| US-04 | View My Tasks | ✅ List-own-tasks endpoint, scoped to authenticated user | ✅ Task list view, empty-state UI |
| US-05 | Edit My Task | ✅ Edit-task endpoint, ownership check, validation | ✅ Edit-task form, inline update |
| US-06 | Delete My Task | ✅ Delete-task endpoint, ownership check | ✅ Delete action with confirmation dialog |
| US-07 | View All Users | ✅ Admin-only list-users endpoint, role gate | ✅ Admin panel — users list view |
| US-08 | View All Tasks | ✅ Admin-only list-all-tasks endpoint, role gate | ✅ Admin panel — all-tasks view |
| US-09 | Change User Role | ✅ Admin-only change-role endpoint, role gate | ✅ Admin panel — role change control |
| US-10 | Delete User | ✅ Admin-only delete-user endpoint, cascade-delete owned tasks, role gate | ✅ Admin panel — delete-user action with confirmation dialog |

## Coverage Check
- All 10 stories (US-01–US-10) are mapped. ✅
- No gaps: every story has at least one unit responsible for it; most require coordinated work in both units.
- Admin's personal task management (inherited from US-03–US-06 per the approved story plan) is covered by the same Backend/Frontend task endpoints and UI — no duplicate admin-specific task stories/endpoints needed, since authorization is role-agnostic at the ownership level (a task belongs to whichever user created it, Admin included).

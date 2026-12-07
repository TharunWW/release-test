# Code Generation Plan — Frontend Web App Unit (Version 2)

**Unit**: Frontend Web App (`code/v2/frontend/`, created as a copy of v1 `code/frontend/`)
**Stories covered (v2 change)**: US-11: Rate a Task (FR-4.4); US-12: View and Edit My Feedback (FR-4.4); US-13: View All Feedback (FR-4.3, 4.4); plus updated confirmation text for US-06 and US-10.
**Dependencies**: Backend API v2 (generated first; calls are written against its real routes).

**Incremental rule**: only the files below are added or modified in `code/v2/frontend/`; all else stays as copied.

**Stack**: unchanged (React CRA, Tailwind indigo accent, amber stars). Must meet the Enterprise UI Baseline: designed empty/loading/error states, hover/focus states, `data-testid` on interactive elements, and a visual self-check where rendering is available.

**Source inputs**: `frontend-components-2.md`, `business-logic-model-2.md`, `business-rules-2.md` (FR-09..FR-16), `stories-2.md`, and the real backend v2 routes.

---

## Step 1: Rating control and task wiring (US-11, US-12)
- [x] `code/v2/frontend/src/components/tasks/RatingControl.js` — NEW: five-star input, "Not rated yet" state, optimistic update with revert + inline error, calls `PUT /api/tasks/:taskId/feedback`
- [x] `code/v2/frontend/src/components/tasks/TaskItem.js` — MODIFY: render `RatingControl` with `task.myRating`
- [x] `code/v2/frontend/src/pages/TaskDashboardPage.js` — MODIFY (added during generation: the delete-confirm text lives here, not in TaskItem): confirmation mentions feedback removal
- [x] `code/v2/frontend/tests/RatingControl.test.js` — NEW
- [x] `code/v2/frontend/tests/TaskDashboardPage.test.js` — reviewed, no change needed (existing assertions still hold)

## Step 2: Admin feedback view (US-13)
- [ ] `code/v2/frontend/src/components/admin/AllFeedbackList.js` — NEW: read-only table (task, user, rating, date), spinner, error, "No feedback yet" empty state; calls `GET /api/admin/feedback`
- [ ] `code/v2/frontend/src/pages/AdminPanelPage.js` — MODIFY: Users / All Tasks / Feedback tabs; reload lists after cascade deletes
- [ ] `code/v2/frontend/src/components/admin/UserList.js` — MODIFY: delete-user confirmation mentions feedback removal
- [ ] `code/v2/frontend/src/components/admin/AllTasksList.js` — MODIFY: show the admin's own `RatingControl`
- [ ] `code/v2/frontend/tests/AllFeedbackList.test.js` — NEW
- [ ] `code/v2/frontend/tests/AdminPanelPage.test.js` — MODIFY (tabs)

## Step 3: Documentation
- [ ] `code/v2/frontend/README.md` — MODIFY: feedback UI summary
- [ ] `artifacts/build/frontend-web-app/docs/ui-overview-2.md` — NEW

---

## File to User Story Map

| File path | User stories |
|-----------|--------------|
| code/v2/frontend/src/components/tasks/RatingControl.js | US-11: Rate a Task (FR-4.4); US-12: View and Edit My Feedback (FR-4.4) |
| code/v2/frontend/src/components/tasks/TaskItem.js | US-11: Rate a Task (FR-4.4); US-12: View and Edit My Feedback (FR-4.4) |
| code/v2/frontend/src/pages/TaskDashboardPage.js | US-06: Delete My Task; US-11: Rate a Task (FR-4.4) |
| code/v2/frontend/tests/RatingControl.test.js | US-11: Rate a Task (FR-4.4); US-12: View and Edit My Feedback (FR-4.4) |
| code/v2/frontend/tests/TaskDashboardPage.test.js | US-11: Rate a Task (FR-4.4); US-12: View and Edit My Feedback (FR-4.4) |
| code/v2/frontend/src/components/admin/AllFeedbackList.js | US-13: View All Feedback (FR-4.3, 4.4) |
| code/v2/frontend/src/pages/AdminPanelPage.js | US-13: View All Feedback (FR-4.3, 4.4); US-10: Delete User |
| code/v2/frontend/src/components/admin/UserList.js | US-10: Delete User |
| code/v2/frontend/src/components/admin/AllTasksList.js | US-08: View All Tasks; US-11: Rate a Task (FR-4.4) |
| code/v2/frontend/tests/AllFeedbackList.test.js | US-13: View All Feedback (FR-4.3, 4.4) |
| code/v2/frontend/tests/AdminPanelPage.test.js | US-13: View All Feedback (FR-4.3, 4.4) |
| code/v2/frontend/README.md | US-11: Rate a Task (FR-4.4); US-12: View and Edit My Feedback (FR-4.4); US-13: View All Feedback (FR-4.3, 4.4) |
| artifacts/build/frontend-web-app/docs/ui-overview-2.md | US-11: Rate a Task (FR-4.4); US-12: View and Edit My Feedback (FR-4.4); US-13: View All Feedback (FR-4.3, 4.4) |

**Self-check**: 13 planned files == 13 map rows. ✅

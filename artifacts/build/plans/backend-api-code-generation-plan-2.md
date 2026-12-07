# Code Generation Plan — Backend API Unit (Version 2)

**Unit**: Backend API (`code/v2/backend/`, created as a copy of the v1 `code/backend/`)
**Stories covered (v2 change)**: US-11: Rate a Task (FR-4.4); US-12: View and Edit My Feedback (FR-4.4); US-13: View All Feedback (FR-4.3, 4.4); plus updates to US-04, US-06, US-08, US-10 (feedback cascade / `myRating`).
**Dependencies**: none on the Frontend unit. Frontend is generated after this unit against these real routes.

**Incremental rule**: only the files below are added or modified inside `code/v2/backend/`. Everything else stays exactly as copied from v1.

**Source inputs**: `business-logic-model-2.md`, `business-rules-2.md` (BR-16..BR-21), `domain-entities-2.md`, `infrastructure-design-2.md`, `components-2.md`, `component-methods-2.md`, `stories-2.md`.

**Routes added**: `PUT /api/tasks/:taskId/feedback`, `GET /api/tasks/:taskId/feedback`, `GET /api/admin/feedback`. Changed: `GET /api/tasks` and `GET /api/admin/tasks` now include `myRating`.

---

## Step 1: Foundation — schema and data access
- [x] `code/v2/backend/prisma/schema.prisma` — MODIFY: add `Feedback` model (id, taskId, userId, rating Int, createdAt, updatedAt; `@@unique([taskId, userId])`, `@@index([userId])`; both relations `onDelete: Cascade`) and back-relations on `User` and `Task`
- [x] `code/v2/backend/src/dataAccess/feedbackDataAccess.js` — NEW: `upsert`, `findByTaskAndUser`, `findAllWithDetails`
- [x] `code/v2/backend/src/dataAccess/taskDataAccess.js` — MODIFY: `findAllByOwner(ownerId, callerId)` and `findAllWithOwner(callerId)` attach `myRating`
- [x] `code/v2/backend/tests/unit/feedbackDataAccess.test.js` — NEW

## Step 2: Business logic and API
- [x] `code/v2/backend/src/controllers/feedbackController.js` — NEW: `submitFeedback`, `getMyFeedback` (BR-16, BR-17)
- [x] `code/v2/backend/src/controllers/taskController.js` — MODIFY: pass caller id to `findAllByOwner`
- [x] `code/v2/backend/src/controllers/adminController.js` — MODIFY: `listAllFeedback`; pass caller id to `findAllWithOwner`
- [x] `code/v2/backend/src/routes/feedbackRoutes.js` — NEW: the two task feedback routes (auth-protected)
- [x] `code/v2/backend/src/routes/adminRoutes.js` — MODIFY: add `GET /feedback`
- [x] `code/v2/backend/src/app.js` — MODIFY: mount feedback routes
- [x] `code/v2/backend/tests/unit/feedbackController.test.js` — NEW
- [x] `code/v2/backend/tests/unit/taskController.test.js` — MODIFY (new call signature)
- [x] `code/v2/backend/tests/unit/adminController.test.js` — MODIFY (listAllFeedback, new call signature)
- [x] `code/v2/backend/tests/integration/feedback.integration.test.js` — NEW

Additional file touched (missing from the original step list, already in the map's spirit): `code/v2/backend/tests/integration/tasks.integration.test.js` — MODIFY (new `findAllByOwner(u1, u1)` call signature).

## Step 3: Documentation
- [ ] `code/v2/backend/README.md` — MODIFY: feedback endpoints and schema sync note
- [ ] `artifacts/build/backend-api/docs/api-reference-2.md` — NEW: full API reference incl. feedback

---

## File to User Story Map

| File path | User stories |
|-----------|--------------|
| code/v2/backend/prisma/schema.prisma | US-11: Rate a Task (FR-4.4); US-12: View and Edit My Feedback (FR-4.4); US-13: View All Feedback (FR-4.3, 4.4); US-06: Delete My Task; US-10: Delete User |
| code/v2/backend/src/dataAccess/feedbackDataAccess.js | US-11: Rate a Task (FR-4.4); US-12: View and Edit My Feedback (FR-4.4); US-13: View All Feedback (FR-4.3, 4.4) |
| code/v2/backend/src/dataAccess/taskDataAccess.js | US-04: View My Tasks; US-08: View All Tasks; US-12: View and Edit My Feedback (FR-4.4) |
| code/v2/backend/tests/unit/feedbackDataAccess.test.js | US-11: Rate a Task (FR-4.4); US-12: View and Edit My Feedback (FR-4.4); US-13: View All Feedback (FR-4.3, 4.4) |
| code/v2/backend/src/controllers/feedbackController.js | US-11: Rate a Task (FR-4.4); US-12: View and Edit My Feedback (FR-4.4) |
| code/v2/backend/src/controllers/taskController.js | US-04: View My Tasks; US-12: View and Edit My Feedback (FR-4.4) |
| code/v2/backend/src/controllers/adminController.js | US-08: View All Tasks; US-13: View All Feedback (FR-4.3, 4.4) |
| code/v2/backend/src/routes/feedbackRoutes.js | US-11: Rate a Task (FR-4.4); US-12: View and Edit My Feedback (FR-4.4) |
| code/v2/backend/src/routes/adminRoutes.js | US-13: View All Feedback (FR-4.3, 4.4) |
| code/v2/backend/src/app.js | US-11: Rate a Task (FR-4.4); US-12: View and Edit My Feedback (FR-4.4) |
| code/v2/backend/tests/unit/feedbackController.test.js | US-11: Rate a Task (FR-4.4); US-12: View and Edit My Feedback (FR-4.4) |
| code/v2/backend/tests/unit/taskController.test.js | US-04: View My Tasks; US-12: View and Edit My Feedback (FR-4.4) |
| code/v2/backend/tests/unit/adminController.test.js | US-08: View All Tasks; US-13: View All Feedback (FR-4.3, 4.4) |
| code/v2/backend/tests/integration/feedback.integration.test.js | US-11: Rate a Task (FR-4.4); US-12: View and Edit My Feedback (FR-4.4); US-13: View All Feedback (FR-4.3, 4.4) |
| code/v2/backend/tests/integration/tasks.integration.test.js | US-04: View My Tasks; US-12: View and Edit My Feedback (FR-4.4) |
| code/v2/backend/README.md | US-11: Rate a Task (FR-4.4); US-12: View and Edit My Feedback (FR-4.4); US-13: View All Feedback (FR-4.3, 4.4) |
| artifacts/build/backend-api/docs/api-reference-2.md | US-11: Rate a Task (FR-4.4); US-12: View and Edit My Feedback (FR-4.4); US-13: View All Feedback (FR-4.3, 4.4) |

**Self-check**: 17 planned files == 17 map rows. ✅

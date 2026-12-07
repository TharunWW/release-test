# Application Design Plan — Task Manager Web App (Version 2)

**Scope**: Whole-app component/service architecture spanning the 2 units (Backend API, Frontend Web App), per `inception/units/unit-of-work-2.md`. Version 2 extends the v1 design with the **per-task feedback system** (1–5 star rating, one entry per user per task, admin read-only list) from `inception/specs/specs-2.md` and stories US-11 to US-13 in `stories-2.md`.

## Plan Checklist

- [x] Generate `components-2.md` — v1 components plus `FeedbackController`, `FeedbackDataAccess`, and frontend `RatingControl`, `AllFeedbackList`
- [x] Generate `component-methods-2.md` — method signatures incl. feedback upsert/read/list
- [x] Generate `services-2.md` — orchestration points incl. feedback upsert and cascades
- [x] Generate `component-dependency-2.md` — updated matrices and feedback flows
- [x] Generate `app-architecture-2.md` — consolidated architecture document
- [x] Validate design completeness against `specs-2.md` and `unit-of-work-2.md`

## Clarifying Questions

None newly asked. The v1 decisions still apply and cover the feedback feature unchanged:

- Q1=B: 2-layer backend (controllers call data access directly, no service layer)
- Q2=A: Prisma ORM
- Q3=A: React Context + hooks
- Q4=A: direct synchronous calls
- Q5=A: simple layered monolith per unit

## Version 2 Design Decisions (derived, not user-answered)

- Feedback is a new `Feedback` model with a unique (`taskId`, `userId`) pair. Submitting performs an upsert, which satisfies "resubmitting edits".
- Cascades are DB-level (`onDelete: Cascade` from `Task` and `User`), consistent with the v1 cascade approach.
- A user's own rating is returned embedded in the task list as `myRating`, to avoid per-task round trips.
- Feedback authorization is server-side: users may rate only tasks they own; admins may rate any task.

# Functional Design Plan — Backend API Unit (Version 2)

**Scope summary (v2)**: Backend API now covers auth (US-01, US-02), owner-scoped tasks (US-03–US-06), admin management (US-07–US-10) **and per-task feedback (US-11–US-13)**. Source: `specs-2.md`, `stories-2.md`, `unit-of-work-2.md`, `app-architecture-2.md`.

**Questions**: None new. Feedback behaviour was settled in the approved v2 requirement answers (rating only 1–5, one entry per user per task, editable, admin read-only list). v1 decisions Q1–Q4 still apply.

## Steps
- [x] Analyze unit context (v2 unit definition, story map, component methods)
- [x] Extend business logic model with feedback flows (submit, get mine, admin list, `myRating` in task lists, cascades)
- [x] Extend business rules (BR-16 to BR-21)
- [x] Extend domain entities (`Feedback` entity, relationships, cascades)
- [x] Log and present for approval

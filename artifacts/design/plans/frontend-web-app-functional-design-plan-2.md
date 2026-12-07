# Functional Design Plan — Frontend Web App Unit (Version 2)

**Scope summary (v2)**: Frontend Web App covers registration/login (US-01, US-02), the user task dashboard (US-03–US-06), the admin panel (US-07–US-10) **and per-task star-rating feedback (US-11–US-13)**. Source: `specs-2.md`, `stories-2.md`, `unit-of-work-2.md`, `app-architecture-2.md`, and the approved Backend API functional design (`business-logic-model-2.md`).

**Note**: No version 1 functional design files exist for this unit, so these `-2` files are the complete unit design (v1 behaviour plus v2 feedback), not a delta.

**Questions**: None new. Feedback behaviour was settled in the approved v2 answers (1–5 rating only, one entry per user per task, editable, admin read-only list). v1 decisions apply: React SPA, React Context for auth state (Q3=A), `REACT_APP_API_BASE_URL`, REST/JSON only.

## Steps
- [x] Analyze unit context (unit definition, story map, component methods)
- [x] Define frontend business logic flows (auth, tasks, admin, rating)
- [x] Define business rules (validation, role gating, rating UX, error handling)
- [x] Define client-side domain entities (view models and state)
- [x] Define component hierarchy, props/state, API integration, styling approach
- [x] Log and present for approval

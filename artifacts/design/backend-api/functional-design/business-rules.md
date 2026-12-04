# Business Rules — Backend API Unit

Explicit, testable business rules derived from `business-logic-model.md` and the user stories. Each rule is independently verifiable and maps back to the story/criterion that drives it.

---

## Authentication Rules

**BR-01 — Email uniqueness**
A registration request with an email that already exists in the system is always rejected (`409`), regardless of case. Email comparison is case-insensitive (`user@test.com` and `User@Test.com` are the same account).
*Source: US-01*

**BR-02 — Password minimum requirement**
A password is valid if it is a non-empty string (after trimming whitespace). No minimum length, character class, or strength rule is enforced.
*Source: approved Functional Design plan, Q1 = A (minimal)*

**BR-03 — Self-registration role lock**
Every account created via `POST /api/auth/register` is created with `role = 'user'`. There is no request field, parameter, or payload value that can cause a self-registered account to be created with `role = 'admin'`.
*Source: US-01*

**BR-04 — Generic login failure message**
A login attempt with a non-existent email and a login attempt with a correct email but wrong password both return the identical error message and status code (`401`, generic "Invalid email or password"). The two failure cases are never distinguishable from the response.
*Source: US-02*

**BR-05 — Password hashing, always**
A plaintext password is never written to the database, logged, or included in any response body, at any point in the registration, login, or admin-seeding flow. Only the bcrypt hash is persisted.
*Source: spec §3, US-01*

**BR-06 — Token expiration**
An issued JWT is valid for exactly 1 hour from issuance. A request presenting a token older than 1 hour is rejected with `401`, identical to an invalid/malformed token.
*Source: approved Functional Design plan, Q2 = A*

**BR-07 — Role is a token-time snapshot**
The `role` used to authorize a request is the role embedded in that request's JWT at the time the token was issued (at login), not a live lookup against the current database value. A role change made by an Admin does not retroactively invalidate another user's already-issued, not-yet-expired token.
*Source: business-logic-model.md §3 — explicit tradeoff deriving from BR-06's token-based (not session-based) design*

---

## Task Ownership Rules

**BR-08 — Strict task ownership**
A task's `ownerId` is immutable after creation and is always set to the id of the user who created it (`req.user.id` at creation time) — never a client-supplied value. Every read, update, and delete operation against `/api/tasks/*` (the non-admin task endpoints) is filtered or checked against `ownerId === req.user.id`, including when the requester's role is Admin. There is no endpoint under `/api/tasks/*` through which any user can view, edit, or delete a task they do not own.
*Source: US-03, US-04, US-05, US-06*

**BR-09 — Task field limits**
`title`: required, non-empty after trimming, maximum 100 characters. `description`: optional, maximum 1000 characters when provided. Both limits apply identically on create and on edit.
*Source: approved Functional Design plan, Q4 = A*

**BR-10 — Admin's elevated visibility does not grant elevated task mutation rights**
An Admin's access to `/api/admin/tasks` (read-only, all owners) never permits editing or deleting another user's task. The only way a task is modified/deleted by anyone other than its owner is indirectly, via BR-13 (cascade on user deletion).
*Source: US-08, business-logic-model.md §4.3–4.4*

---

## Admin Management Rules

**BR-11 — Admin-only route gating**
Every route under `/api/admin/*` rejects a non-admin authenticated user with `403` and rejects an unauthenticated request with `401`. There is no admin capability reachable through any other path.
*Source: US-07, US-08, US-09, US-10, spec §4.4*

**BR-12 — Zero-admin safeguard applies to both demotion and deletion, including self**
A role-change or user-deletion request is rejected with `400` if, and only if, completing it would result in zero users with `role = 'admin'` remaining in the system. This check:
- Is evaluated at request time against the current count of Admin users.
- Applies identically whether the admin performing the action is changing/deleting *themselves* or *another* admin — there is no self-action exemption.
- Does **not** apply to any other combination (e.g. demoting one admin when at least one other admin remains is always permitted).
*Source: approved Functional Design plan, Q3 = A — resolves the spec's previously unaddressed edge case; supersedes the general "self-demotion is out of scope" note in US-09, which only meant no *extra* restriction beyond this safeguard was required*

**BR-13 — User deletion cascades to owned tasks**
Deleting a user (via `DELETE /api/admin/users/:id`) permanently and unconditionally deletes every task owned by that user, in the same operation. There is no "orphaned task" state possible in this system.
*Source: US-10, spec §4.3*

**BR-14 — Role values are a closed set**
The only valid values for a user's `role` field, anywhere in the system (registration, seeding, role-change), are exactly `'user'` and `'admin'`. A `PATCH .../role` request with any other value is rejected with `400` before any other rule (including BR-12) is evaluated.
*Source: business-logic-model.md §5.3*

---

## Seeded Admin Account Rule

**BR-15 — Idempotent seeding**
The `admin@test.com` account is created at most once, ever. Every application startup checks for its existence first; if present, no write occurs and no error is raised. If the account's role is ever changed away from `'admin'` by a later admin action (BR-12 permitting, i.e. another admin exists), the seeder does **not** re-create or restore it — seeding only runs on "account missing", never on "account present but not admin".
*Source: spec §5*

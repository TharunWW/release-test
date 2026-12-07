# Business Rules — Backend API Unit (Version 2)

Explicit, testable business rules derived from `business-logic-model-2.md` and the user stories. Each rule maps back to the story/criterion that drives it. BR-01 to BR-15 are unchanged from v1 except where marked **[v2]**; BR-16 to BR-21 are new.

---

## Authentication Rules

**BR-01 — Email uniqueness**
A registration with an existing email is always rejected (`409`), case-insensitively (`user@test.com` and `User@Test.com` are the same account).
*Source: US-01*

**BR-02 — Password minimum requirement**
A password is valid if it is a non-empty string (after trimming). No length, class, or strength rule.
*Source: Q1 = A (minimal)*

**BR-03 — Self-registration role lock**
Every account created via `POST /api/auth/register` has `role = 'user'`. No request field can create a self-registered Admin.
*Source: US-01*

**BR-04 — Generic login failure message**
Unknown email and wrong password return the identical `401` "Invalid email or password".
*Source: US-02*

**BR-05 — Password hashing, always**
A plaintext password is never written to the database, logged, or returned. Only the bcrypt hash is persisted.
*Source: spec §3, US-01*

**BR-06 — Token expiration**
A JWT is valid for exactly 1 hour. An older token is rejected with `401`, identical to an invalid token.
*Source: Q2 = A*

**BR-07 — Role is a token-time snapshot**
The `role` used to authorize a request is the one embedded in the JWT at issue time, not a live database lookup. A later role change does not retroactively affect an already-issued token. **[v2]** This applies equally to feedback authorization (BR-17) and admin feedback listing (BR-20).
*Source: business-logic-model-2.md §3*

---

## Task Ownership Rules

**BR-08 — Strict task ownership**
`ownerId` is immutable and always `req.user.id` at creation. Every read, update and delete on `/api/tasks/*` task records (list, edit, delete) is filtered/checked against `ownerId === req.user.id`, including for Admin. **[v2]** The feedback endpoints under `/api/tasks/:taskId/feedback` are governed by BR-17 instead, which additionally lets an Admin rate any task; they never expose or modify task fields.
*Source: US-03–US-06*

**BR-09 — Task field limits**
`title`: required, non-empty after trimming, ≤ 100 chars. `description`: optional, ≤ 1000 chars. Same on create and edit.
*Source: Q4 = A*

**BR-10 — Admin's elevated visibility does not grant elevated task mutation rights**
Admin access to `/api/admin/tasks` is read-only. An admin can never edit or delete another user's task; the only indirect removal is the user-deletion cascade (BR-13). **[v2]** Admin's ability to rate any task (BR-17) does not change a task.
*Source: US-08*

---

## Admin Management Rules

**BR-11 — Admin-only route gating**
Every `/api/admin/*` route rejects a non-admin with `403` and an unauthenticated request with `401`. **[v2]** This includes `GET /api/admin/feedback`.
*Source: US-07, US-08, US-09, US-10, US-13, spec §4.4*

**BR-12 — Zero-admin safeguard applies to demotion and deletion, including self**
A role-change or user-deletion is rejected with `400` if, and only if, it would leave zero Admins. Evaluated at request time, no self-action exemption, and no effect on any other combination.
*Source: Q3 = A*

**BR-13 — User deletion cascades to owned tasks**
Deleting a user permanently deletes every task they own in the same operation. No orphaned tasks. **[v2]** Feedback removal that follows from this is defined in BR-19.
*Source: US-10, spec §4.3*

**BR-14 — Role values are a closed set**
Only `'user'` and `'admin'` are valid roles. Any other value in `PATCH .../role` → `400`, evaluated before BR-12.
*Source: business-logic-model-2.md §5.3*

---

## Seeded Admin Account Rule

**BR-15 — Idempotent seeding**
`admin@test.com` is created at most once. Seeding runs only on "account missing", never on "present but not admin".
*Source: spec §5*

---

## Feedback Rules **[v2, new]**

**BR-16 — Rating validity**
A rating must be a JSON number that is an integer from 1 to 5 inclusive. Numeric strings, decimals, zero, negatives, values above 5, `null` and missing values are rejected with `400`. Feedback has **no comment or other text field**; any extra fields in the request body are ignored. Validation is evaluated before any database lookup.
*Source: US-11, `specs-2.md`*

**BR-17 — Who can give and read feedback on a task**
A caller may submit or read feedback on a task only if they own it or their token role is `'admin'`. Any other authenticated caller receives `403`; a non-existent task returns `404` (checked before authorization, so the status reflects task existence for any authenticated caller). Unauthenticated → `401`.
*Source: US-11, US-12*

**BR-18 — One entry per user per task; resubmitting edits**
At most one feedback entry exists for any (task, user) pair. Submitting again updates the existing entry's rating and `updatedAt` rather than creating a second one; `createdAt` is preserved. This uniqueness is enforced at the data layer as well as in the controller, so concurrent submissions cannot create duplicates.
*Source: US-11, US-12*

**BR-19 — Feedback lifecycle cascades**
Feedback never outlives either of its parents:
- Deleting a task deletes all feedback on that task, from every user.
- Deleting a user deletes all feedback that user submitted (on any task) and, via BR-13, all feedback on tasks they owned.
Editing a task, or changing a user's role, never changes or removes feedback.
*Source: US-06, US-10 (v2 updates)*

**BR-20 — Admin feedback view is read-only and complete**
`GET /api/admin/feedback` returns every feedback entry in the system with task title, submitting user's email, rating, and timestamps, newest first by `updatedAt`. It has no filtering or pagination and there is no admin endpoint to edit or delete feedback. Password hashes and any other user fields are never included.
*Source: US-13, `specs-2.md`*

**BR-21 — Own-rating visibility (`myRating`)**
Task list responses (`GET /api/tasks`, `GET /api/admin/tasks`) include `myRating` for each task: the **requesting user's own** rating or `null`. A user never receives another user's rating through the non-admin endpoints. The rating is always derived from `req.user.id`, never a client-supplied id.
*Source: US-12*

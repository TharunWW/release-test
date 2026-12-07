# Domain Entities — Backend API Unit (Version 2)

Technology-agnostic entity definitions (field-level detail; concrete Prisma schema is finalized in Build). Version 2 adds the `Feedback` entity; `User` and `Task` gain relationships only.

---

## Entity: User

| Field | Type | Constraints |
|---|---|---|
| `id` | identifier (UUID or auto-increment integer) | Primary key, system-generated |
| `email` | string | Required, unique (case-insensitive, BR-01), valid email format |
| `passwordHash` | string | Required, never exposed in any API response, never logged |
| `role` | enum: `'user'` \| `'admin'` | Required, defaults to `'user'` on self-registration (BR-03); closed set (BR-14) |
| `createdAt` | timestamp | System-generated at creation |

**Relationships**:
- `User` 1 ─── * `Task` (owner). Deleting a `User` cascades to all their `Task` records (BR-13).
- **[v2]** `User` 1 ─── * `Feedback` (author). Deleting a `User` cascades to all feedback they submitted (BR-19).

**Invariants**:
- At least one `role = 'admin'` user exists once the system has started (enforced at operation level, BR-12).
- `email` unique across all users, case-insensitive.

---

## Entity: Task

| Field | Type | Constraints |
|---|---|---|
| `id` | identifier | Primary key, system-generated |
| `title` | string | Required, non-empty after trimming, max 100 chars (BR-09) |
| `description` | string | Optional, max 1000 chars (BR-09) |
| `ownerId` | identifier (FK → `User.id`) | Required, immutable, never client-supplied (BR-08) |
| `createdAt` | timestamp | System-generated |
| `updatedAt` | timestamp | Updated on every edit |

**Relationships**:
- `Task` * ─── 1 `User` (owner). Deleted with its owner (BR-13).
- **[v2]** `Task` 1 ─── * `Feedback`. Deleting a `Task` cascades to all its feedback (BR-19).

**Invariants**:
- `ownerId` always references an existing `User`.
- No shared or unassigned tasks.

---

## Entity: Feedback **[v2, new]**

| Field | Type | Constraints |
|---|---|---|
| `id` | identifier | Primary key, system-generated |
| `taskId` | identifier (FK → `Task.id`) | Required, immutable; cascade delete with the task (BR-19) |
| `userId` | identifier (FK → `User.id`) | Required, immutable, always `req.user.id` at creation (never client-supplied); cascade delete with the user (BR-19) |
| `rating` | integer | Required, whole number 1–5 inclusive (BR-16) |
| `createdAt` | timestamp | System-generated at first submission, preserved on edit |
| `updatedAt` | timestamp | Set at creation and refreshed every time the rating is resubmitted |

**Relationships**:
- `Feedback` * ─── 1 `Task`; `Feedback` * ─── 1 `User` (the author, who is either the task owner or an Admin per BR-17 at submission time).

**Invariants**:
- **Unique on (`taskId`, `userId`)** — at most one entry per user per task (BR-18), enforced by a data-layer unique constraint.
- No comment/text field exists.
- A `Feedback` row can never exist without both its `Task` and its `User` (cascades).
- An author's later role change does not alter existing feedback (BR-19).

**Derived views (not stored)**:
- `myRating` on a task list item = `rating` of the `Feedback` row for (that task, requesting user), or `null` (BR-21).
- Admin feedback row = `Feedback` joined with `Task.title` and `User.email` (BR-20).

---

## Entity: AuthToken (conceptual — not persisted)

| Claim | Type | Notes |
|---|---|---|
| `userId` | identifier | References `User.id` at issuance |
| `role` | enum: `'user'` \| `'admin'` | Snapshot at issue time (BR-07); also used for feedback authorization (BR-17) |
| `iat` / `exp` | timestamp | `exp` = `iat` + 1 hour (BR-06) |

---

## Entity Relationship Summary

```
User (1) ──────< (many) Task (1) ──────< (many) Feedback >────── (many) User (1)
  id                      id                     id                      (author)
  email (unique)          title                  taskId (FK)
  passwordHash            description            userId (FK)
  role (user|admin)       ownerId (FK -> User)   rating (1..5)
  createdAt               createdAt              createdAt
                          updatedAt              updatedAt

Unique: Feedback (taskId, userId)
Cascades: delete User  -> deletes their Tasks and the Feedback they authored
          delete Task  -> deletes all Feedback on that Task
```

# Domain Entities — Backend API Unit

Technology-agnostic entity definitions (field-level detail; concrete ORM/table mapping is finalized against these in Build). Reflects Prisma as the chosen data-access technology (approved in Application Design) but the shapes below are expressed independent of any specific schema syntax.

---

## Entity: User

| Field | Type | Constraints |
|---|---|---|
| `id` | identifier (UUID or auto-increment integer) | Primary key, system-generated |
| `email` | string | Required, unique (case-insensitive, per BR-01), valid email format |
| `passwordHash` | string | Required, never exposed in any API response, never logged |
| `role` | enum: `'user'` \| `'admin'` | Required, defaults to `'user'` on self-registration (BR-03); closed set (BR-14) |
| `createdAt` | timestamp | System-generated at creation |

**Relationships**:
- `User` 1 ─── * `Task` (one user owns many tasks). Deleting a `User` cascades delete to all related `Task` records (BR-13).

**Invariants**:
- At least one `User` with `role = 'admin'` must exist at all times once the system has started (enforced at the operation level — role-change and delete — per BR-12, not as a standalone DB constraint).
- `email` is unique across all users, case-insensitive.

---

## Entity: Task

| Field | Type | Constraints |
|---|---|---|
| `id` | identifier (UUID or auto-increment integer) | Primary key, system-generated |
| `title` | string | Required, non-empty after trimming, max 100 chars (BR-09) |
| `description` | string | Optional, max 1000 chars when present (BR-09) |
| `ownerId` | identifier (foreign key → `User.id`) | Required, immutable after creation (BR-08), never client-supplied |
| `createdAt` | timestamp | System-generated at creation |
| `updatedAt` | timestamp | System-generated, updated on every edit |

**Relationships**:
- `Task` * ─── 1 `User` (every task belongs to exactly one owner). On owner deletion, the task is deleted too (cascade, BR-13) — a `Task` can never exist without its owner.

**Invariants**:
- `ownerId` always refers to a currently-existing `User` (enforced by the cascade-delete relationship — no dangling references possible).
- No "shared" or "unassigned" tasks exist in this scope (per spec §8, out of scope).

---

## Entity: AuthToken (conceptual — not persisted)

Not a stored entity — represents the shape of the JWT payload issued by `TokenService` and is included here because it carries business-meaningful data (role) relied on by multiple business rules.

| Claim | Type | Notes |
|---|---|---|
| `userId` | identifier | References `User.id` at issuance time |
| `role` | enum: `'user'` \| `'admin'` | Snapshot of the user's role **at the moment the token was issued** (BR-07) — not re-validated against the database per-request |
| `iat` / `exp` | timestamp | Standard JWT issued-at / expiry claims; `exp` = `iat` + 1 hour (BR-06) |

---

## Entity Relationship Summary

```
User (1) ──────< (many) Task
  id                      id
  email (unique)          title
  passwordHash            description
  role (user|admin)       ownerId (FK -> User.id)
  createdAt               createdAt
                          updatedAt

Cascade: deleting a User deletes all of that User's Task rows.
```

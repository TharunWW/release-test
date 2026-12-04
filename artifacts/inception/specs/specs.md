# Task Manager Web App — Specification

## 1. Overview
A simple full-stack Task Manager web application allowing individual users to manage their own tasks, and administrators to manage users and oversee all tasks across the system.

**Stack**: React (frontend), Node.js/Express (backend), PostgreSQL (database).

## 2. Actors / Roles

| Role | Description |
|---|---|
| **User** | Registers/logs in with email + password. Can create, edit, delete, and view only their own tasks. |
| **Admin** | Has all User capabilities for their own tasks, plus: view all users, view all tasks (across all users), change a user's role (User ↔ Admin), delete users. |

## 3. Authentication
- Email + password registration and login.
- Passwords stored securely (hashed, e.g. bcrypt) — never stored or transmitted in plain text.
- Session/token-based authentication (e.g. JWT) to authorize subsequent requests and enforce role-based access control.
- Role (`admin` / `user`) is attached to the authenticated session and used to gate access to admin-only endpoints and UI.

## 4. Functional Requirements

### 4.1 User-facing (available to both User and Admin, scoped to their own tasks)
- **Register**: create an account with email + password.
- **Login**: authenticate with email + password.
- **Create task**: title, description.
- **Edit task**: update title and/or description of a task the user owns.
- **Delete task**: remove a task the user owns.
- **View tasks**: list/view only tasks the logged-in user created.

### 4.2 Task fields
Each task has:
- `title` (required)
- `description` (optional/free text)

(Per clarification: no due date, priority, or status fields in this scope — kept minimal.)

### 4.3 Admin-facing (Admin role only)
- **View all users**: list of all registered users (email, role).
- **View all tasks**: list of all tasks across all users, regardless of owner.
- **Change a user's role**: promote/demote a user between `User` and `Admin`.
- **Delete a user**: remove a user account from the system.
  - Deleting a user also removes (or reassigns/cascades — implementation detail for Design) that user's tasks, since tasks cannot be orphaned without an owner.

### 4.4 Authorization rules
- A User cannot view, edit, or delete another user's tasks.
- A User cannot access admin-only views or actions (view all users/tasks, change roles, delete users).
- An Admin can manage their own tasks like a User, plus has access to all admin-only actions.

## 5. Seeded Admin Account
- On first deployment/initialization, the system seeds one Admin account:
  - Email: `admin@test.com`
  - Role: `Admin`
- **Initial password handling**: the exact initial password/reset mechanism for this seeded account is a decision deferred to the **Release phase** (user will specify or confirm at that time). Until then, the working assumption carried into Design/Build is: the account is seeded with a secure, randomly-generated temporary password, and standard secure-credential-handling practice applies (e.g. the ability to change the password after first login). This will be revisited and finalized when the Release phase executes deployment.

## 6. Non-Functional Notes (minimal, Simple workflow scope)
- Passwords must be hashed at rest (never plaintext).
- Basic input validation on forms (required fields, valid email format).
- Basic error handling/feedback for failed logins, invalid input, and unauthorized access attempts.

## 7. Deployment Target
- Deployed to a simple, free/low-cost hosting platform suitable for a small full-stack app (frontend + backend + PostgreSQL) — specific platform to be selected by AI at Release time based on best fit for this stack.
- A live URL will be provided to the user once Release completes.

## 8. Out of Scope (for this Simple-workflow build)
- Task due dates, priorities, statuses, categories, or tags.
- Password reset / "forgot password" flow (beyond the seeded admin's first-login handling, to be finalized at Release).
- Email verification, notifications, or third-party/social login.
- Multi-tenancy, teams, or task sharing/collaboration between users.

## 9. Source
Derived from `inception/requirements/user-requirement.md` and answered `inception/specs/requirement-verification-questions.md`.

# Task Manager Web App — Specification (Version 2)

Combined specification: version 1 scope plus the per-task feedback feature (version 2).

## 1. Overview
A simple full-stack Task Manager web application allowing individual users to manage their own tasks, and administrators to manage users and oversee all tasks across the system. **Version 2 adds a simple per-task feedback system**: users rate individual tasks, and admins can view all feedback.

**Stack**: React (frontend), Node.js/Express (backend), PostgreSQL (database).

## 2. Actors / Roles

| Role | Description |
|---|---|
| **User** | Registers/logs in with email + password. Can create, edit, delete, and view only their own tasks. Can submit, view, and edit their own feedback (star rating) on tasks they can view. |
| **Admin** | Has all User capabilities for their own tasks, plus: view all users, view all tasks, change a user's role (User ↔ Admin), delete users, and **view all feedback**. |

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

(No due date, priority, or status fields — kept minimal.)

### 4.3 Admin-facing (Admin role only)
- **View all users**: list of all registered users (email, role).
- **View all tasks**: list of all tasks across all users, regardless of owner.
- **Change a user's role**: promote/demote a user between `User` and `Admin`.
- **Delete a user**: remove a user account from the system.
  - Deleting a user also removes (or reassigns/cascades — implementation detail for Design) that user's tasks and that user's feedback, since neither can be orphaned.
- **View all feedback (v2)**: read-only list of all feedback entries showing task, user, rating, and date.

### 4.4 Feedback (v2)
- **Content**: a feedback entry is a **star rating from 1 to 5 only**. There is no comment field.
- **Who can submit**: any logged-in user, on any task they can view. Regular users can view only their own tasks; admins can view all tasks.
- **Cardinality**: **one feedback entry per user per task**. Resubmitting edits the existing entry rather than creating a new one.
- **Own feedback**: a user can see and edit their own feedback on a task.
- **Admin view**: admins see all feedback in a read-only list (task, user, rating, date). No filters, no delete or moderation.
- **Cascades**: deleting a task removes its feedback; deleting a user removes that user's feedback.
- **Validation**: rating must be an integer from 1 to 5.

### 4.5 Authorization rules
- A User cannot view, edit, or delete another user's tasks.
- A User cannot access admin-only views or actions (view all users/tasks/feedback, change roles, delete users).
- A User can submit, view, and edit only their own feedback, and only on tasks they can view.
- An Admin can manage their own tasks like a User, plus has access to all admin-only actions, including viewing all feedback.

## 5. Seeded Admin Account
- On first deployment/initialization, the system seeds one Admin account:
  - Email: `admin@test.com`
  - Role: `Admin`
- **Initial password handling**: the seeded admin's initial password is randomly generated and stored in AWS Secrets Manager at Release time (see Release phase artifacts); the ability to change the password after first login follows standard secure-credential practice.

## 6. Non-Functional Notes (minimal)
- Passwords must be hashed at rest (never plaintext).
- Basic input validation on forms (required fields, valid email format, rating range 1–5).
- Basic error handling/feedback for failed logins, invalid input, and unauthorized access attempts.
- Feedback endpoints enforce authorization server-side, not only in the UI.

## 7. Deployment Target
- Deployed on AWS (EC2 backend, RDS PostgreSQL, S3 static frontend), as planned in Release for v1. Version 2 deployment (including the new feedback table/schema sync) will happen when Release is run for version 2; v1 deployment is on hold.

## 8. Out of Scope
- Task due dates, priorities, statuses, categories, or tags.
- Password reset / "forgot password" flow.
- Email verification, notifications, or third-party/social login.
- Multi-tenancy, teams, or task sharing/collaboration.
- Feedback comments, admin filtering of feedback, admin deletion/moderation of feedback, and multiple feedback entries per user per task.

## 9. Source
Derived from `inception/requirements/user-requirement.md`, `user-requirement-2.md`, and the answered `requirement-verification-questions.md` and `requirement-verification-questions-2.md`.

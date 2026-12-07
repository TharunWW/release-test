# User Stories — Task Manager Web App (Version 2)

Acceptance criteria use concise bullet points. Breakdown approach: Persona-Based, grouped by feature area — Auth → Task Management → Admin Management → Task Feedback (v2).

---

## Epic: Authentication

### US-01: Register
**As a** new user
**I want to** register with an email and password
**So that** I can create an account and access the task manager

**Acceptance Criteria**:
- User submits email + password to register
- Email must be unique; a duplicate registration attempt is rejected with a clear error message
- Password is hashed before storage — never stored in plain text
- New self-registered accounts are always created with role = "User" (the "Admin" role can never be self-selected at registration — only assigned later by an existing Admin)
- On successful registration, the user is logged in (or can immediately log in) and lands on their task dashboard

**Persona**: Jamie (User)

---

### US-02: Login
**As a** registered user (User or Admin)
**I want to** log in with my email and password
**So that** I can access my account and the features for my role

**Acceptance Criteria**:
- User submits email + password
- Invalid credentials return one generic error, without revealing which field was incorrect
- On success, the user receives a session/auth token and their role is known to the frontend so the correct UI is shown
- The seeded Admin account (`admin@test.com`) can log in with its generated initial password

**Persona**: Jamie (User), Morgan (Admin)

---

## Epic: Task Management (User — inherited by Admin for personal tasks)

> Admin inherits all four stories below for managing their own personal tasks.

### US-03: Create Task
**As a** logged-in user
**I want to** create a new task with a title and description
**So that** I can track something I need to do

**Acceptance Criteria**:
- User provides a title (required) and description (optional)
- A new task is created and owned by the logged-in user only
- The new task appears immediately in the user's task list
- Attempting to create a task with no title is rejected with a validation error

**Persona**: Jamie (User); also Morgan (Admin) for personal tasks

---

### US-04: View My Tasks
**As a** logged-in user
**I want to** view a list of my own tasks
**So that** I can see what I need to do

**Acceptance Criteria**:
- User sees only tasks they personally own — never another user's tasks
- Each task in the list shows its title and description
- An empty list is shown clearly (e.g., "No tasks yet") when the user has no tasks

**Persona**: Jamie (User); also Morgan (Admin) for personal tasks

---

### US-05: Edit My Task
**As a** logged-in user
**I want to** edit the title and/or description of one of my own tasks
**So that** I can keep my task list accurate and up to date

**Acceptance Criteria**:
- User can update title and/or description of a task they own
- A user cannot edit a task owned by another user
- Edited task reflects the new values immediately after saving
- Editing to an empty title is rejected with a validation error

**Persona**: Jamie (User); also Morgan (Admin) for personal tasks

---

### US-06: Delete My Task *(updated in v2)*
**As a** logged-in user
**I want to** delete one of my own tasks
**So that** I can remove tasks that are no longer relevant

**Acceptance Criteria**:
- User can delete a task they own
- A user cannot delete a task owned by another user
- Deleted task is immediately removed from the user's task list
- User is asked to confirm before a task is permanently deleted
- **(v2)** Deleting a task also removes all feedback entries on that task

**Persona**: Jamie (User); also Morgan (Admin) for personal tasks

---

## Epic: Admin Management (Admin only)

### US-07: View All Users
**As an** Admin
**I want to** view a list of all registered users
**So that** I can oversee who has access to the system

**Acceptance Criteria**:
- Admin sees a list of all users, showing at minimum each user's email and current role
- A User (non-admin) cannot access this list
- List reflects newly registered users and any role/deletion changes without delay

**Persona**: Morgan (Admin)

---

### US-08: View All Tasks
**As an** Admin
**I want to** view all tasks created by all users
**So that** I can have full visibility into system-wide activity

**Acceptance Criteria**:
- Admin sees every task in the system, including which user owns each task
- A User (non-admin) cannot access this system-wide view

**Persona**: Morgan (Admin)

---

### US-09: Change User Role
**As an** Admin
**I want to** change another user's role between User and Admin
**So that** I can grant or revoke administrative access as needed

**Acceptance Criteria**:
- Admin selects a user and changes their role (User → Admin or Admin → User)
- The role change takes effect immediately (on the user's next action/request)
- A non-admin cannot change any user's role
- No explicit self-demotion safeguard beyond normal access control

**Persona**: Morgan (Admin)

---

### US-10: Delete User *(updated in v2)*
**As an** Admin
**I want to** delete a user account
**So that** I can remove accounts that should no longer have access

**Acceptance Criteria**:
- Admin selects a user and deletes their account
- Deleting a user permanently deletes all tasks owned by that user (simple cascade delete)
- **(v2)** Deleting a user also permanently deletes all feedback entries submitted by that user
- A non-admin cannot delete any user account
- Admin is asked to confirm before a user (and their tasks and feedback) is permanently deleted

**Persona**: Morgan (Admin)

---

## Epic: Task Feedback (v2)

### US-11: Rate a Task (FR-4.4)
**As a** logged-in user
**I want to** give a 1-5 star rating on a task I can view
**So that** I can record how I feel about that task

**Acceptance Criteria**:
- User can submit a rating on any task they can view (Users: their own tasks; Admins: any task)
- Rating must be a whole number from 1 to 5; any other value is rejected with a validation error
- There is no comment field
- Only one feedback entry exists per user per task; submitting again updates the existing entry instead of creating a duplicate
- A user cannot submit feedback on a task they cannot view; the server rejects it

**Persona**: Jamie (User), Morgan (Admin)

---

### US-12: View and Edit My Feedback (FR-4.4)
**As a** logged-in user
**I want to** see and change the rating I gave on a task
**So that** I can correct it if my opinion changes

**Acceptance Criteria**:
- When viewing a task, the user sees their own current rating, or a clear "not rated yet" state
- User can change their rating; the new value replaces the old one immediately
- A user cannot see or edit another user's feedback through this flow

**Persona**: Jamie (User), Morgan (Admin)

---

### US-13: View All Feedback (FR-4.3, 4.4)
**As an** Admin
**I want to** view all feedback submitted across the system
**So that** I can see how users rate tasks

**Acceptance Criteria**:
- Admin sees a read-only list of all feedback entries showing task, user, rating, and date
- An empty state is shown when there is no feedback yet
- No filtering, deletion, or moderation controls are provided
- A User (non-admin) cannot access this list; the server rejects the request

**Persona**: Morgan (Admin)

---

## Story Summary

| ID | Title | Epic | Persona(s) |
|---|---|---|---|
| US-01 | Register | Authentication | Jamie (User) |
| US-02 | Login | Authentication | Jamie (User), Morgan (Admin) |
| US-03 | Create Task | Task Management | Jamie (User), Morgan (Admin) |
| US-04 | View My Tasks | Task Management | Jamie (User), Morgan (Admin) |
| US-05 | Edit My Task | Task Management | Jamie (User), Morgan (Admin) |
| US-06 | Delete My Task (updated) | Task Management | Jamie (User), Morgan (Admin) |
| US-07 | View All Users | Admin Management | Morgan (Admin) |
| US-08 | View All Tasks | Admin Management | Morgan (Admin) |
| US-09 | Change User Role | Admin Management | Morgan (Admin) |
| US-10 | Delete User (updated) | Admin Management | Morgan (Admin) |
| US-11 | Rate a Task (new) | Task Feedback | Jamie (User), Morgan (Admin) |
| US-12 | View and Edit My Feedback (new) | Task Feedback | Jamie (User), Morgan (Admin) |
| US-13 | View All Feedback (new) | Task Feedback | Morgan (Admin) |

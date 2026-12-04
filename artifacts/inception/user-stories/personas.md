# Personas — Task Manager Web App

One persona per role, matching the system's 2-role model (per approved story plan, Question 1 = A).

## Persona 1: Standard User

**Name**: Jamie (User)

**Role**: User

**Goal**: Keep track of personal to-dos without any distraction from other people's tasks or admin concerns.

**Behavior**:
- Registers with email + password
- Logs in and immediately sees only their own tasks
- Creates, edits, deletes, and reviews their own tasks as their day-to-day workflow changes
- Has no visibility into other users, other users' tasks, or role management

**Needs from the system**:
- A fast, uncluttered task list scoped to their account
- Clear feedback when a task action succeeds or fails
- Confidence that their data is private to them

## Persona 2: Administrator

**Name**: Morgan (Admin)

**Role**: Admin

**Goal**: Oversee all accounts and tasks in the system, and manage user roles/accounts as needed, while also being able to manage their own personal tasks like any user.

**Behavior**:
- Logs in with the seeded admin account (`admin@test.com`), setting a password on first login
- Views a list of all users and all tasks across the system
- Changes a user's role (e.g., promote a User to Admin, or demote)
- Deletes user accounts (which cascades to delete that user's tasks — per approved story plan, Question 2 = A)
- Also creates/edits/deletes/views their own personal tasks — Admin inherits all User task-management capability rather than having separate duplicate stories (per approved story plan, Question 4 = A)

**Needs from the system**:
- A clear administrative view separate from personal task management
- Safe, unambiguous controls for role changes and user deletion (since deletion is destructive/cascading)
- The same straightforward personal task experience a User gets

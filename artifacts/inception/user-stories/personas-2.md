# Personas — Task Manager Web App (Version 2)

Version 2 introduces no new user type, so the two personas remain, with their feedback behavior added.

## Persona 1: Standard User

**Name**: Jamie (User)

**Role**: User

**Goal**: Keep track of personal to-dos without any distraction from other people's tasks or admin concerns.

**Behavior**:
- Registers with email + password
- Logs in and immediately sees only their own tasks
- Creates, edits, deletes, and reviews their own tasks
- **(v2)** Gives a 1-5 star rating on their tasks and can change it later
- Has no visibility into other users, other users' tasks, other users' feedback, or role management

**Needs from the system**:
- A fast, uncluttered task list scoped to their account
- Clear feedback when a task action succeeds or fails
- **(v2)** A quick, obvious way to rate a task and see the rating they gave
- Confidence that their data is private to them

## Persona 2: Administrator

**Name**: Morgan (Admin)

**Role**: Admin

**Goal**: Oversee all accounts, tasks and feedback in the system, and manage user roles/accounts as needed, while also managing their own personal tasks like any user.

**Behavior**:
- Logs in with the seeded admin account (`admin@test.com`)
- Views a list of all users and all tasks across the system
- Changes a user's role and deletes user accounts (cascading to that user's tasks and feedback)
- Also creates/edits/deletes/views their own personal tasks, and can rate any task they can view
- **(v2)** Views a read-only list of all feedback (task, user, rating, date)

**Needs from the system**:
- A clear administrative view separate from personal task management
- Safe, unambiguous controls for role changes and user deletion
- **(v2)** A simple, readable overview of all feedback without filters or moderation overhead

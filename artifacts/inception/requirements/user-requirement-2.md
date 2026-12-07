# User Requirement — Version 2 (combined)

## Original request (v1, unchanged)
Build a simple Task Manager web app and release it.

Features:
- Login and register (email + password)
- Two roles: Admin and User
- User side: create, edit, delete and view their own tasks
- Admin side: see all users and all tasks, change a user's role, delete users

Admin access:
- Make me the admin. Seed an admin account with my email (admin@test.com) and a password I set on first login.

Tech: React frontend, Node/Express backend, PostgreSQL database.

Once it's released, give me the live URL.

## Version 2 addition (verbatim)
"add simple feedback system to this"

Clarified by the user: **Users give feedback on individual tasks, such as a rating or comment per task, and admins can view it.**

## Combined scope
Everything in v1, plus a simple per-task feedback feature: a user can leave a rating and/or comment on a task, and admins can view all feedback in the admin panel.

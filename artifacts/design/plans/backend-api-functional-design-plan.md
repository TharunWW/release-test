# Functional Design Plan — Backend API Unit

## Scope Recap
Detailed, technology-agnostic business logic design for the **Backend API** unit (`code/backend/`): business logic model, business rules, and domain entities covering auth (US-01, US-02), task CRUD scoped to owner (US-03–US-06), and admin management (US-07–US-10), building on the components/methods already approved in Application Design (`AuthController`, `TaskController`, `AdminController`, `AuthMiddleware`, `RoleMiddleware`, `PasswordHasher`, `TokenService`, `UserDataAccess`, `TaskDataAccess`, `AdminSeeder`).

## Plan Steps
- [x] Analyze unit context (unit-of-work, story map, approved app-architecture components/methods)
- [x] Identify clarification points affecting business logic/rules
- [ ] Collect answers
- [ ] Generate `business-logic-model.md`
- [ ] Generate `business-rules.md`
- [ ] Generate `domain-entities.md`
- [ ] Log completion and auto-continue

## Clarifying Questions

### Question 1
What password validation rules should registration/login enforce?

A) Minimal — only "non-empty" required (fastest, matches Simple-workflow scope; no strength rules)

B) Basic strength rule — minimum 8 characters

C) Stronger rule — minimum 8 characters plus at least one number

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Minimal — only "non-empty" required (fastest, matches Simple-workflow scope; no strength rules)

### Question 2
How long should an issued auth token (JWT) remain valid before the user must log in again?

A) 1 hour (short-lived, more secure)

B) 24 hours (convenient for a small app, re-login once a day)

C) 7 days (long-lived, minimal friction)

D) Other (please describe after [Answer]: tag below)

[Answer]: A) 1 hour (short-lived, more secure)

### Question 3
The spec doesn't address this edge case: what should happen if an Admin tries to demote the **last remaining Admin** (including themselves) down to User, leaving the system with zero admins?

A) Block it — reject the role change with an error if it would leave zero admins

B) Allow it — no safeguard, admin can demote anyone (including the last admin); matches "out of scope" note in US-09

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Block it — reject the role change with an error if it would leave zero admins

### Question 4
What's the maximum length for a task's `title` and `description` fields (needed for validation rules and the database schema)?

A) title ≤ 100 chars, description ≤ 1000 chars (reasonable small-app defaults)

B) No explicit max length — rely on database column defaults only

C) Other (please describe after [Answer]: tag below)

[Answer]: A) title ≤ 100 chars, description ≤ 1000 chars (reasonable small-app defaults)

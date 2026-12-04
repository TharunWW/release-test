# Functional Design Plan — Backend API

## Scope
Detailed, technology-agnostic business logic for the Backend API unit: `AuthComponent`, `UserManagementComponent`, `LeaveRequestComponent`, and the shared `DataAccessComponent`, building on `app-architecture.md` and `components.md`/`component-methods.md`.

## Planned Steps
- [ ] Define domain entities (`User`, `LeaveRequest`) with full field list, types, and constraints
- [ ] Define business logic model: registration/first-user-Admin bootstrap, login, leave request lifecycle, approval/rejection
- [ ] Define business rules: validation rules, role-based access rules, state-transition rules
- [ ] Resolve the clarifying questions below before finalizing

## Clarifying Questions

### Question 1
What password validation rule should the Backend API enforce at registration?

A) Minimum 8 characters, no other complexity rules (recommended — simple internal app)

B) Minimum 8 characters, plus at least one number and one letter

C) No minimum enforced — any non-empty password accepted

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Minimum 8 characters, no other complexity rules (recommended — simple internal app)

### Question 2
Should a leave request be rejected if its start date is in the past?

A) Yes — reject requests with a start date before today

B) No — allow any date, including past dates (e.g. for backfilling records)

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Yes — reject requests with a start date before today

### Question 3
Should the system block a new leave request that overlaps an existing Pending/Approved request for the same employee?

A) No — allow overlapping requests; the manager can judge manually

B) Yes — block a new request if its date range overlaps an existing Pending or Approved request

C) Other (please describe after [Answer]: tag below)

[Answer]: A) No — allow overlapping requests; the manager can judge manually

### Question 4
How long should an issued JWT remain valid before the user must log in again?

A) 24 hours

B) 7 days

C) Other (please describe after [Answer]: tag below)

[Answer]: A) 24 hours

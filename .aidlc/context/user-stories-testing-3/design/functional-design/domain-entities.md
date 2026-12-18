# Domain Entities — Leave Management App

## User
| Field | Type | Notes |
|---|---|---|
| id | int | PK |
| username | text | unique |
| password_hash | text | PBKDF2 |
| full_name | text | |
| role | enum | employee, manager |
| manager_id | int, nullable | FK to User. Null only for the seeded senior manager |
| annual_allowance | int | default 20 (fixed total, no yearly reset) |

## Token
token (PK, opaque), user_id (FK), created_at.

## LeaveRequest
| Field | Type | Notes |
|---|---|---|
| id | int | PK |
| user_id | int | requester |
| start_date, end_date | ISO date | inclusive range |
| days | int | working days (Mon-Fri), computed at creation, always >= 1 |
| reason | text | required, 1-500 chars |
| status | enum | pending, approved, rejected, cancelled |
| manager_comment | text, nullable | |
| created_at, decided_at | ISO UTC | decided_at null while pending |

## Relationships
- User 1..* LeaveRequest.
- User *..1 User (manager). Employees report to a manager; managers report to the seeded senior manager.
- Balance is derived: allowance minus sum(days) of approved requests. Never stored.

## Status lifecycle
```
pending -> approved   (manager)
pending -> rejected   (manager)
pending -> cancelled  (owner)
```
approved, rejected and cancelled are terminal.

## Seed data
- Senior manager (no manager_id), two managers reporting to the senior manager, and employees reporting to managers. Demo passwords are documented in the README.

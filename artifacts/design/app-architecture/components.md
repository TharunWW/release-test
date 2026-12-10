# Components

| Component | Purpose / Responsibilities | Interface |
|---|---|---|
| Web Layer (routes + templates) | Server-rendered pages, form handling, flash/error messages | HTTP routes: /members, /plans, /checkins |
| MemberService | Member CRUD, deactivate, search, plan assignment | Python methods |
| PlanService | Plan CRUD, deactivate | Python methods |
| CheckInService | Record check-ins with eligibility check; history queries | Python methods |
| Repository (data access) | SQLite persistence for members, plans, check-ins | Python methods |
| Validation | Input validation, clear error messages | Functions |
| Database | SQLite file; tables: members, plans, checkins | SQL |

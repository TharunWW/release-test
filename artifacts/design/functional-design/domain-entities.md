# Domain Entities

## Member
- id (PK), name (required), email (unique, required), phone (optional)
- status: ACTIVE | INACTIVE
- plan_id (FK Plan, nullable), plan_start_date, plan_end_date (nullable)
- created_at

## Plan
- id (PK), name (required), duration_days (int > 0), price (decimal >= 0)
- is_active (bool), created_at

## CheckIn
- id (PK), member_id (FK Member), checked_in_at (timestamp)

## Relationships
- Plan 1..* Member (current plan only)
- Member 1..* CheckIn

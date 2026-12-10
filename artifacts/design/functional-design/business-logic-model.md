# Business Logic Model - Gym Membership System

## Member registration
1. Validate name, email (format), phone (optional).
2. Reject if email already exists.
3. Create member with status ACTIVE and no plan.

## Plan management
- Create/update plan: name, duration_days (>0), price (>=0), is_active=true.
- Deactivate plan: set is_active=false. Existing members keep it until it ends; it cannot be newly assigned.

## Assign plan to member
1. Member must be ACTIVE; plan must be is_active.
2. start_date = today (or supplied date).
3. end_date = start_date + duration_days (inclusive end date, per Q3).
4. If member already has a plan, replace it immediately with new start/end dates (Q1).

## Check-in
1. Member must exist and be ACTIVE.
2. Member must have a plan with today <= end_date and today >= start_date.
3. If either fails, block with a clear error; nothing recorded (Q2).
4. Otherwise record a checkin with timestamp. Multiple per day allowed (Q4).

## Queries
- Check-in history by member; check-ins by day.
- Membership status is derived: ACTIVE plan if today <= end_date, else EXPIRED, or NONE.

## Member deactivation
Set status INACTIVE; history retained; check-in blocked.

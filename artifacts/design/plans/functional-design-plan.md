# Functional Design Plan - Gym Membership System (single unit)

## Steps
- [ ] Analyze unit context (specs.md, app-architecture.md)
- [ ] Answer clarification questions below
- [ ] Generate business-logic-model.md
- [ ] Generate business-rules.md
- [ ] Generate domain-entities.md
- [ ] Generate frontend-components.md (server-rendered UI)

## Questions

## Question 1
When a member is assigned a new plan while they already have an active plan, what should happen?

A) Replace the current plan immediately (new start date, end date recomputed)

B) Reject; the current plan must be expired or removed first

C) Queue the new plan to start when the current one ends

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Replace the current plan immediately (new start date, end date recomputed)

## Question 2
How should check-in behave for an inactive member or one with an expired plan?

A) Block the check-in with a clear error

B) Allow it but show a warning and flag the record

C) Warn and let staff confirm with an override

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Block the check-in with a clear error

## Question 3
How should the plan end date be computed?

A) start date + duration days (end date inclusive)

B) start date + duration days (end date exclusive)

C) Other (please describe after [Answer]: tag below)

[Answer]: A) start date + duration days (end date inclusive)

## Question 4
Can a member check in more than once per day?

A) Yes, every check-in is recorded

B) No, one per day; duplicates are rejected with a message

C) Warn on duplicate but allow it

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Yes, every check-in is recorded

## Question 5
How should deactivating a plan that has members assigned be handled?

A) Allowed; existing members keep it until it ends, but it can't be newly assigned

B) Blocked while any active member uses it

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Allowed; existing members keep it until it ends, but it can't be newly assigned

## Question 6
What uniqueness rule applies to members?

A) Email must be unique

B) Email and phone must both be unique

C) No uniqueness constraint

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Email must be unique

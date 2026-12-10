# Business Rules

| ID | Rule |
|---|---|
| BR-1 | Member email must be unique (case-insensitive) and valid format. |
| BR-2 | Member name is required. |
| BR-3 | Plan duration_days must be a positive integer; price >= 0. |
| BR-4 | end_date = start_date + duration_days, inclusive. |
| BR-5 | Assigning a plan replaces any current plan immediately and recomputes dates. |
| BR-6 | Only active plans can be assigned; deactivated plans stay valid for existing members until end_date. |
| BR-7 | Check-in is blocked for inactive members, members without a plan, or with an expired/not-yet-started plan, with a clear error message. |
| BR-8 | Multiple check-ins per day are allowed; each is recorded. |
| BR-9 | Check-in records are never deleted; deactivating a member retains history. |
| BR-10 | Membership status is computed from dates at read time, not stored. |

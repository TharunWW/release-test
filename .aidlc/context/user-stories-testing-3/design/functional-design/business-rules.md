# Business Rules — Leave Management App

| ID | Rule | Error |
|---|---|---|
| BR-01 | Only Mon-Fri days count toward a request; holidays ignored | |
| BR-02 | A request with zero working days is rejected | 400 "Selected dates contain no working days" |
| BR-03 | start_date must be today or later | 400 "Start date cannot be in the past" |
| BR-04 | end_date must be on or after start_date | 400 "End date must be on or after start date" |
| BR-05 | reason required, trimmed, 1-500 characters | 400 |
| BR-06 | A request may not overlap the user's own pending or approved requests | 409 "Overlaps an existing request" |
| BR-07 | days requested must not exceed remaining balance | 400 "Insufficient balance: N days remaining" |
| BR-08 | Allowance is a fixed 20 days, no yearly reset; year-spanning ranges allowed | |
| BR-09 | Only the applicant's direct manager may decide a request | 403 |
| BR-10 | Only pending requests can be decided or cancelled | 400 |
| BR-11 | Rejection requires a comment (max 500 chars) | 400 |
| BR-12 | Balance is re-checked at approval inside the same transaction | 400 |
| BR-13 | Only the owner may cancel; only pending requests | 403 / 400 |
| BR-14 | Managers apply like employees; the seeded senior manager approves them | |
| BR-15 | Login errors are generic; passwords hashed with PBKDF2 | 401 |
| BR-16 | Users see only their own requests; managers additionally see pending requests of their direct reports | 403 / 404 |

## Validation order for apply
Dates valid, BR-03, BR-04, BR-05, BR-02, BR-06, BR-07.

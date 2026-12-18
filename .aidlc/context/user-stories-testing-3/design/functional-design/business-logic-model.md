# Business Logic Model — Leave Management App

## Working-day count
count_working_days(start, end): number of dates d with start <= d <= end and weekday(d) in Mon..Fri. Public holidays are ignored.

## US-01 Login
1. Look up user by username; verify the password against its PBKDF2 hash.
2. Failure: 401 with a generic "Invalid username or password" (no hint which part failed).
3. Success: create an opaque token, return {token, user}.
Every other endpoint resolves the bearer token to a user, else 401. Manager-only endpoints return 403 for employees.

## US-02 / US-07 Apply for leave
1. Validate input: dates parse, end >= start, start >= today, reason non-empty.
2. days = count_working_days; if 0, reject (400).
3. Reject with 409 if any of the user's pending or approved requests overlaps [start, end] (overlap: a.start <= b.end and b.start <= a.end).
4. Check remaining balance >= days, else 400 with the shortfall shown.
5. Insert as pending. Return 201.
The request is routed to the applicant's manager (manager_id).

## US-03 Decide
1. Caller must be a manager and the request's applicant must have manager_id == caller.
2. Request must be pending, else 400.
3. Within one transaction: re-check the applicant's remaining balance if approving (400 if insufficient), set status, manager_comment and decided_at.
4. Rejection comment is required; approval comment optional.

## US-06 Cancel
Owner only (403 otherwise). Only pending requests can be cancelled (400 otherwise). Set status to cancelled.

## US-04 Balance
used = sum(days) of approved requests; remaining = allowance - used. Pending requests do not reduce the balance but are checked at apply and approve time.

## US-05 History
Own requests, newest first, optional status filter. Includes status, comment and decision date.

## Manager's own leave
Managers apply with the same flow; their manager (the seeded senior manager) approves. The senior manager has no approver, so can view and approve but their own requests are not supported in the UI (apply is hidden for them).

## Years
A single fixed allowance with no year logic. Ranges spanning year boundaries are allowed.

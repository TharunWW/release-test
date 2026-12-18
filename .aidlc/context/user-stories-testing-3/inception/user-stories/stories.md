# User Stories

One story per functional requirement (FR-1 to FR-7).

## US-01 Login (FR-1)
**Persona**: Employee, Manager
**Requirements**: FR-1
**Story**: As a user, I want to sign in with my username and password so that I see the screens for my role.
**Target outcome**: Authenticated access with role-appropriate navigation.
**Acceptance Criteria**
- AC1: Valid credentials sign the user in and open the home screen for their role.
- AC2: Invalid credentials show a clear error and no session is created.
- AC3: Employees cannot see or call manager-only screens and endpoints (403).
- AC4: Unauthenticated requests to protected endpoints are rejected (401) and redirected to login.
- AC5: Passwords are stored hashed.
**Definition of Done**: Role checks on every endpoint; seeded demo users can sign in; tests pass.

## US-02 Apply for leave (FR-2)
**Persona**: Employee, Manager
**Requirements**: FR-2
**Story**: As an employee, I want to submit a leave request with start date, end date and reason so that my manager can decide on it.
**Target outcome**: A Pending request with correctly calculated working days.
**Acceptance Criteria**
- AC1: A valid submission creates a Pending request and shows a confirmation toast.
- AC2: Working days exclude Saturdays and Sundays.
- AC3: End date before start date is rejected with an inline error.
- AC4: A request exceeding the remaining balance is rejected with a message showing the balance.
- AC5: Reason and dates are required; missing fields show inline validation.
**Definition of Done**: Day calculation unit-tested; form validated client and server side.

## US-03 Approve or reject requests (FR-3)
**Persona**: Manager
**Requirements**: FR-3
**Story**: As a manager, I want to approve or reject my team's pending requests with an optional comment so that employees get a clear decision.
**Target outcome**: Decisions recorded, balance updated on approval.
**Acceptance Criteria**
- AC1: Manager sees only pending requests of their direct reports.
- AC2: Approving sets status Approved and deducts the days from the employee's balance.
- AC3: Rejecting sets status Rejected, balance unchanged; comment is stored.
- AC4: A request already decided or cancelled cannot be decided again.
- AC5: A manager cannot decide requests of employees outside their team (403).
- AC6: Empty pending list shows a designed empty state.
**Definition of Done**: Balance deduction is atomic with status change; tests pass.

## US-04 View leave balance (FR-4)
**Persona**: Employee, Manager
**Requirements**: FR-4
**Story**: As an employee, I want to see my remaining leave balance so that I can plan time off.
**Target outcome**: Accurate balance visible on the home screen.
**Acceptance Criteria**
- AC1: Balance shows remaining days out of the 20-day annual allowance.
- AC2: Balance decreases only when a request is approved.
- AC3: Balance is restored when an approved request is not applicable (pending/rejected/cancelled never deduct).
**Definition of Done**: Balance computed consistently across screens.

## US-05 View request history (FR-5)
**Persona**: Employee, Manager
**Requirements**: FR-5
**Story**: As an employee, I want to see all my requests with status so that I can track outcomes.
**Target outcome**: A clear, filterable history list.
**Acceptance Criteria**
- AC1: Lists own requests only, with dates, working days, status chip and manager comment.
- AC2: Statuses shown: Pending, Approved, Rejected, Cancelled.
- AC3: Most recent first; filter by status.
- AC4: No requests shows an empty state with a prompt to apply.
**Definition of Done**: Users cannot see others' requests.

## US-06 Cancel pending request (FR-6)
**Persona**: Employee, Manager
**Requirements**: FR-6
**Story**: As an employee, I want to cancel a pending request so that I can withdraw it if plans change.
**Target outcome**: Request status becomes Cancelled.
**Acceptance Criteria**
- AC1: Cancel is offered only on own Pending requests, with a confirmation step.
- AC2: Cancelling sets status Cancelled and shows a toast.
- AC3: Approved, rejected or already cancelled requests cannot be cancelled.
- AC4: Cancelling another user's request is rejected (403).
**Definition of Done**: Balance unaffected; tests pass.

## US-07 Block overlapping requests (FR-7)
**Persona**: Employee, Manager
**Requirements**: FR-7
**Story**: As an employee, I want overlapping requests to be blocked so that I do not double-book leave.
**Target outcome**: No overlapping Pending/Approved requests per user.
**Acceptance Criteria**
- AC1: A request overlapping any own Pending or Approved request is rejected with a message naming the conflicting dates.
- AC2: Overlap with Rejected or Cancelled requests is allowed.
- AC3: Adjacent (non-overlapping) date ranges are accepted.
**Definition of Done**: Overlap logic unit-tested for boundary dates.

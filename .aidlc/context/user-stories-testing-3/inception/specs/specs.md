# Specification: Simple Leave Management System

## 1. Overview
A small web application that lets employees apply for leave and track it, and lets managers approve or reject requests.

## 2. Roles
- **Employee**: applies for leave, views own balance and request history.
- **Manager**: views pending requests from their team, approves or rejects them (with optional comment). Managers can also apply for leave (approved by a designated manager/self-service rule noted below).

## 3. Functional Requirements
- FR-1 Login: users sign in with username and password; role determines the available screens.
- FR-2 Apply for leave: employee submits start date, end date, reason. Working days are calculated (Mon-Fri); end date must not precede start date; request is rejected if it exceeds the remaining balance.
- FR-3 Approve/reject: manager sees pending requests of their direct reports and approves or rejects with an optional comment. Approval deducts days from the balance.
- FR-4 Leave balance: employee sees remaining balance (single leave pool, default 20 days per year).
- FR-5 Request history: employee sees all own requests with status (Pending, Approved, Rejected, Cancelled), dates, days and manager comment.
- FR-6 Cancel: employee may cancel their own pending request.
- FR-7 Validation: overlapping requests with existing pending/approved ones are blocked.

## 4. Non-Functional Requirements
- Simple, polished, responsive UI (app shell, status chips, form validation, toasts, empty states).
- Passwords hashed; session/token-based auth; role checks on every endpoint.
- SQLite persistence; seeded demo data (one manager, a few employees).
- Fast response for small teams (<100 users).

## 5. Out of Scope
HR/Admin role, configurable leave types, holiday calendar, team calendar, email notifications, SSO.

## 6. Technology
- Backend: Python, FastAPI
- Database: SQLite
- Frontend: simple web frontend (served by the backend; HTML/CSS/JS)

## 7. Assumptions
- One leave type with a fixed annual allowance of 20 days.
- Each employee has exactly one manager; managers are seeded users.
- Weekends excluded from day counts; public holidays not considered.

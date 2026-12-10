# Specification: Simple Gym Membership System

## 1. Overview
A simple web application for gym staff to manage members, membership plans, and member check-ins.

## 2. Users
- **Gym staff/admin only.** Members do not log in or self-serve.

## 3. Functional Requirements
### FR-1 Member Registration
- Create, view, edit, and deactivate members.
- Fields: name, email, phone, join date, status (active/inactive), assigned plan.
- Search and list members.

### FR-2 Membership Plans
- Create, view, edit, and deactivate plans.
- Fields: name, price, duration (days), description.
- Assign a plan to a member, with start date and computed end date.

### FR-3 Check-in Tracking
- Record a member check-in with a timestamp.
- Block or warn on check-in for inactive members or those with an expired plan.
- View check-in history, per member and per day.

## 4. Non-Functional Requirements
- Simple, clean, responsive web UI.
- Single-process deployment with a local SQLite database.
- Basic input validation and clear error messages.
- Staff access is assumed to be on a trusted network. Authentication is not in the clarified scope (see Open Items).

## 5. Technology
- Backend: Python (Flask or FastAPI).
- Frontend: simple server-rendered web UI.
- Database: SQLite.

## 6. Out of Scope
- Member self-service portal.
- Payment recording and processing.
- Automated expiry and renewal workflows or notifications.

## 7. Open Items
- Staff login: not requested. Default is none for the simple scope. Can be added later if needed.

## 8. Extension Configuration
No extensions opted in.

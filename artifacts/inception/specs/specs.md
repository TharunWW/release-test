# Leave Management System — Specification

## 1. Overview
A web-based Leave Management System where employees can apply for leave, managers can approve or reject leave requests, and an admin manages user accounts and roles. The system uses a Node.js backend, a React frontend, and SQLite as the database.

## 2. User Roles
- **Admin**: The very first user to register on the system is automatically assigned the Admin role. Admin manages all user accounts (create, edit, deactivate) and assigns roles (Employee / Manager) to subsequently created users.
- **Manager**: Can view all employees' leave requests and approve or reject them. (Flat model — any Manager-role user can act on any employee's request; no manager-to-employee assignment.)
- **Employee**: Can submit leave requests and view the status/history of their own requests.

## 3. Functional Requirements

### 3.1 Authentication & User Bootstrap
- FR-1: The system supports user registration and login (username/email + password).
- FR-2: The very first user to register is automatically assigned the **Admin** role.
- FR-3: All subsequent self-registered or admin-created users default to the **Employee** role unless changed by Admin.
- FR-4: Only authenticated users can access the application; routes are protected based on role.

### 3.2 Admin — User Management
- FR-5: Admin can view a list of all users.
- FR-6: Admin can create new user accounts.
- FR-7: Admin can edit a user's details and change their role (Employee / Manager / Admin).
- FR-8: Admin can deactivate (disable login for) a user account.
- FR-9: Deactivated users cannot log in, but their historical leave records remain visible to Admin/Manager.

### 3.3 Employee — Leave Application
- FR-10: An Employee can submit a leave request specifying a start date, end date, and a reason/comment.
- FR-11: Leave is tracked as a single generic "Leave" type — there is no leave-type categorization and no balance/quota tracking in this version. Employees may request any number of days.
- FR-12: An Employee can view the list and status (Pending / Approved / Rejected) of all leave requests they have submitted.
- FR-13: An Employee cannot edit or delete a request once submitted in this version; they can only view its status.

### 3.4 Manager — Leave Approval
- FR-14: A Manager can view all leave requests submitted by any employee, with status Pending / Approved / Rejected.
- FR-15: A Manager can approve or reject any Pending leave request.
- FR-16: A Manager can optionally add a comment when approving or rejecting a request.
- FR-17: Once a request is Approved or Rejected, it becomes read-only (no further status changes in this version).

### 3.5 Out of Scope (v1)
- Leave type categorization and per-type balance/quota tracking
- Manager-to-employee assignment (reporting hierarchy)
- Employee dashboard showing remaining leave balance
- In-app notifications or email alerts on status change
- Editing/cancelling a submitted leave request
- Multi-level approval workflows

## 4. Non-Functional Requirements (lightweight, Simple workflow)
- NFR-1: Passwords must be securely hashed (e.g. bcrypt) before storage — never stored in plaintext.
- NFR-2: Sessions/requests must be authenticated using a standard mechanism (e.g. JWT) with role-based authorization checks on every protected API route.
- NFR-3: The application should run locally with a single SQLite database file requiring no external DB server setup.
- NFR-4: Basic input validation on both frontend and backend (required fields, valid date ranges — end date not before start date).
- NFR-5: The UI must be responsive and usable on common desktop viewport widths at minimum.

## 5. Technology Stack
- **Backend**: Node.js (Express)
- **Frontend**: React
- **Database**: SQLite
- **Auth**: JWT-based authentication, bcrypt password hashing

## 6. Key Entities (high level)
- **User**: id, name, email, password_hash, role (Admin/Manager/Employee), is_active
- **LeaveRequest**: id, employee_id, start_date, end_date, reason, status (Pending/Approved/Rejected), manager_comment, created_at, updated_at

## 7. Primary User Flows
1. **First-run bootstrap**: First person to register → becomes Admin.
2. **Admin manages users**: Admin creates/edits/deactivates users and assigns Employee/Manager roles.
3. **Employee applies for leave**: Employee logs in → submits a leave request → views status of past requests.
4. **Manager reviews leave**: Manager logs in → views all pending (and past) requests → approves or rejects with optional comment.

## 8. Source
Derived from the approved `requirement-verification-questions.md` (answers: A, A, A) and the original user requirement in `user-requirement.md`.

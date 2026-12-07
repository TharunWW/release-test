# Task Manager — Frontend Web App

React single-page application for the Task Manager, built with Create React App and
styled with Tailwind CSS.

## Features

- Register / Login forms (US-01, US-02) with inline validation and backend error surfacing
- My Tasks dashboard: create, edit, delete, and view your own tasks (US-03–US-06)
- **Task rating (v2, US-11, US-12):** every task shows a five-star control. Click a star to
  save your 1–5 rating, click another to change it. Tasks with no rating show "Not rated yet".
  The new value shows immediately and reverts with an inline error if the save fails.
- Admin Panel (visible only to `admin`-role users) with three tabs (US-07–US-10, US-13):
  - **Users:** view all users, change a role, delete a user
  - **All Tasks:** view all tasks with their owner; admins can rate any task
  - **Feedback (v2):** read-only table of task, user, rating and date, with a
    "No feedback yet" empty state. No filters and no delete action.
- Delete confirmations for tasks and users mention that related feedback is removed too
- Designed loading, empty, and error states throughout

## Prerequisites

- Node.js 18+
- The Backend API (version 2) running and reachable (see `../backend/README.md`). Apply its
  migration for the new `Feedback` table and deploy the backend before this frontend.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy the environment template and point it at your running backend:
   ```bash
   cp .env.example .env
   ```
   | Variable | Description |
   |---|---|
   | `REACT_APP_API_BASE_URL` | Base URL of the Backend API, e.g. `http://localhost:4000` (no trailing slash, no `/api` suffix — routes already include it) |

3. Start the dev server:
   ```bash
   npm start
   ```
   Runs on `http://localhost:3000` by default.

## Running Tests

```bash
npm test
```

Runs all component/page tests (Jest + React Testing Library) in `tests/`.

## Building for Production

```bash
npm run build
```
Outputs a static, deployable bundle to `build/`.

## Routes

| Path | Page | Access |
|---|---|---|
| `/login` | `LoginPage` | Public |
| `/register` | `RegisterPage` | Public |
| `/` | `TaskDashboardPage` | Authenticated |
| `/admin` | `AdminPanelPage` | Authenticated + `admin` role |

## Backend endpoints used for feedback

| Call | Purpose |
|---|---|
| `PUT /api/tasks/:taskId/feedback` `{ rating }` | Save or change your rating |
| `GET /api/admin/feedback` | Admin read-only feedback list |
| `myRating` on task list items | Your own rating, or null |

## Project Structure

```
src/
  api/apiClient.js        fetch wrapper, token storage
  context/AuthContext.js  auth/session state (login/register/logout)
  components/
    routing/               ProtectedRoute, RoleGuard
    layout/                NavBar
    common/                Spinner, EmptyState, ErrorBanner, ConfirmDialog
    tasks/                 TaskForm, TaskList, TaskItem, RatingControl
    admin/                 UserList, AllTasksList, AllFeedbackList
  pages/                   LoginPage, RegisterPage, TaskDashboardPage, AdminPanelPage
  App.js                   router + route guards
  index.js                 React root
tests/                     component/page tests (Jest + RTL)
```

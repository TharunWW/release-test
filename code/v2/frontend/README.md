# Task Manager — Frontend Web App

React single-page application for the Task Manager, built with Create React App and
styled with Tailwind CSS.

## Features

- Register / Login forms (US-01, US-02) with inline validation and backend error surfacing
- My Tasks dashboard: create, edit, delete, and view your own tasks (US-03–US-06)
- Admin Panel (visible only to `admin`-role users): view all users, view all tasks with
  their owner, change a user's role, delete a user (US-07–US-10)
- Designed loading, empty, and error states throughout

## Prerequisites

- Node.js 18+
- The Backend API running and reachable (see `../backend/README.md`)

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

## Project Structure

```
src/
  api/apiClient.js        fetch wrapper, token storage
  context/AuthContext.js  auth/session state (login/register/logout)
  components/
    routing/               ProtectedRoute, RoleGuard
    layout/                NavBar
    common/                Spinner, EmptyState, ErrorBanner, ConfirmDialog
    tasks/                 TaskForm, TaskList, TaskItem
    admin/                 UserList, AllTasksList
  pages/                   LoginPage, RegisterPage, TaskDashboardPage, AdminPanelPage
  App.js                   router + route guards
  index.js                 React root
tests/                     component/page tests (Jest + RTL)
```

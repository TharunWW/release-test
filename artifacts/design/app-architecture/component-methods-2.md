# Component Methods — Task Manager Web App (Version 2)

High-level method signatures only. Detailed business rules and validation are defined in Functional Design. Additions for version 2 are marked **[v2]**.

---

## Unit 1: Backend API

### AuthController
| Method | Input | Output |
|---|---|---|
| `register(req, res)` | `{ email, password }` | `201 { token, user: { id, email, role } }` or `400/409` |
| `login(req, res)` | `{ email, password }` | `200 { token, user: { id, email, role } }` or `401` |

### TaskController
| Method | Input | Output |
|---|---|---|
| `createTask(req, res)` | `{ title, description? }`, `req.user.id` | `201 { task }` or `400` |
| `listTasks(req, res)` | `req.user.id` | `200 { tasks: [{ id, title, description, myRating }] }` **[v2: `myRating` is 1–5 or null]** |
| `updateTask(req, res)` | `:id`, `{ title?, description? }`, `req.user.id` | `200 { task }` or `400/403/404` |
| `deleteTask(req, res)` | `:id`, `req.user.id` | `204` (cascades the task's feedback) or `403/404` |

### FeedbackController **[v2]**
| Method | Input | Output |
|---|---|---|
| `submitFeedback(req, res)` | `:taskId`, `{ rating }`, `req.user` | `200 { feedback: { taskId, rating, updatedAt } }` (create or edit) or `400` (rating not an integer 1–5) / `403` (task not viewable) / `404` (task missing) |
| `getMyFeedback(req, res)` | `:taskId`, `req.user` | `200 { feedback: { taskId, rating, updatedAt } \| null }` or `403/404` |

### AdminController
| Method | Input | Output |
|---|---|---|
| `listUsers(req, res)` | — | `200 { users: [{ id, email, role }] }` |
| `listAllTasks(req, res)` | — | `200 { tasks: [{ id, title, description, ownerId, ownerEmail, myRating }] }` **[v2: `myRating` is the admin's own rating]** |
| `changeUserRole(req, res)` | `:id`, `{ role }` | `200 { user }` or `400/404` |
| `deleteUser(req, res)` | `:id` | `204` (cascades tasks and feedback) or `404` |
| `listAllFeedback(req, res)` **[v2]** | — (admin only) | `200 { feedback: [{ id, taskId, taskTitle, userId, userEmail, rating, createdAt, updatedAt }] }` |

### AuthMiddleware / RoleMiddleware / PasswordHasher / TokenService
Unchanged from version 1 (`verifyToken`, `requireAdmin`, `hash`/`verify`, `issue`/`verify`).

### UserDataAccess
Unchanged signatures. `deleteById(id)` now cascades related `Task` **and `Feedback`** records.

### TaskDataAccess
| Method | Input | Output |
|---|---|---|
| `create({ title, description, ownerId })` | — | `Task` |
| `findAllByOwner(ownerId, viewerId)` | — | `Task[]` with `myRating` for `viewerId` **[v2: includes caller's rating]** |
| `findAllWithOwner(viewerId)` | — (admin) | `Task[]` with owner email and `myRating` **[v2]** |
| `findById(id)` | — | `Task \| null` |
| `update(id, { title?, description? })` | — | `Task` |
| `deleteById(id)` | — | `void` (cascades feedback) |

### FeedbackDataAccess **[v2]**
| Method | Input | Output |
|---|---|---|
| `upsert({ taskId, userId, rating })` | — | `Feedback` (unique on `taskId` + `userId`) |
| `findByTaskAndUser(taskId, userId)` | — | `Feedback \| null` |
| `findAllWithDetails()` | — | `Feedback[]` joined with task title and user email, newest first |

### AdminSeeder
| Method | Input | Output |
|---|---|---|
| `seedAdminIfMissing()` | — | creates `admin@test.com` Admin if absent |

---

## Unit 2: Frontend Web App

### AuthContext / ApiClient / ProtectedRoute
Unchanged from version 1.

### TaskDashboardPage / TaskForm / TaskList
| Method | Input | Output |
|---|---|---|
| `loadTasks()` | — | populates task list state (incl. `myRating`) |
| `submitTask(values)` | `{ title, description? }` | creates or updates a task, refreshes list |
| `deleteTask(id)` | — (after confirm) | removes task, refreshes list |

### RatingControl **[v2]**
| Method | Input | Output |
|---|---|---|
| `submitRating(taskId, rating)` | `taskId`, integer 1–5 | calls `PUT /api/tasks/:taskId/feedback`, updates displayed rating, surfaces errors |

### AdminPanelPage / UserList / AllTasksList / AllFeedbackList
| Method | Input | Output |
|---|---|---|
| `loadUsers()` | — | populates user list state |
| `loadAllTasks()` | — | populates all-tasks state |
| `changeRole(userId, role)` | — | updates a user's role, refreshes list |
| `deleteUser(userId)` | — (after confirm) | removes user, refreshes list |
| `loadAllFeedback()` **[v2]** | — | populates read-only feedback table state |

# Component Methods — Task Manager Web App

High-level method signatures only. Detailed business rules and validation logic are defined later in Functional Design (per-unit).

---

## Unit 1: Backend API

### AuthController
| Method | Input | Output |
|---|---|---|
| `register(req, res)` | `{ email, password }` | `201 { token, user: { id, email, role } }` or `400/409` error |
| `login(req, res)` | `{ email, password }` | `200 { token, user: { id, email, role } }` or `401` error |

### TaskController
| Method | Input | Output |
|---|---|---|
| `createTask(req, res)` | `{ title, description? }`, `req.user.id` | `201 { task }` or `400` error |
| `listTasks(req, res)` | `req.user.id` | `200 { tasks: [] }` |
| `updateTask(req, res)` | `:id`, `{ title?, description? }`, `req.user.id` | `200 { task }` or `400/403/404` |
| `deleteTask(req, res)` | `:id`, `req.user.id` | `204` or `403/404` |

### AdminController
| Method | Input | Output |
|---|---|---|
| `listUsers(req, res)` | — (admin only) | `200 { users: [{ id, email, role }] }` |
| `listAllTasks(req, res)` | — (admin only) | `200 { tasks: [{ id, title, description, ownerId, ownerEmail }] }` |
| `changeUserRole(req, res)` | `:id`, `{ role }` | `200 { user }` or `400/404` |
| `deleteUser(req, res)` | `:id` | `204` (cascades tasks) or `404` |

### AuthMiddleware
| Method | Input | Output |
|---|---|---|
| `verifyToken(req, res, next)` | `Authorization` header | attaches `req.user = { id, role }` or `401` |

### RoleMiddleware
| Method | Input | Output |
|---|---|---|
| `requireAdmin(req, res, next)` | `req.user.role` | `next()` or `403` |

### PasswordHasher
| Method | Input | Output |
|---|---|---|
| `hash(plainPassword)` | string | hashed string |
| `verify(plainPassword, hash)` | strings | boolean |

### TokenService
| Method | Input | Output |
|---|---|---|
| `issue(userId, role)` | ids | signed JWT string |
| `verify(token)` | JWT string | decoded `{ userId, role }` or throws |

### UserDataAccess
| Method | Input | Output |
|---|---|---|
| `create({ email, passwordHash, role })` | — | `User` record |
| `findByEmail(email)` | — | `User \| null` |
| `findById(id)` | — | `User \| null` |
| `findAll()` | — | `User[]` |
| `updateRole(id, role)` | — | `User` |
| `deleteById(id)` | — | cascades related `Task` records |

### TaskDataAccess
| Method | Input | Output |
|---|---|---|
| `create({ title, description, ownerId })` | — | `Task` record |
| `findAllByOwner(ownerId)` | — | `Task[]` |
| `findAllWithOwner()` | — (admin) | `Task[]` joined with owner email |
| `findById(id)` | — | `Task \| null` |
| `update(id, { title?, description? })` | — | `Task` |
| `deleteById(id)` | — | `void` |

### AdminSeeder
| Method | Input | Output |
|---|---|---|
| `seedAdminIfMissing()` | — | creates `admin@test.com` Admin user if absent |

---

## Unit 2: Frontend Web App

### AuthContext
| Method | Input | Output |
|---|---|---|
| `login(email, password)` | credentials | stores token/role; throws on failure |
| `register(email, password)` | credentials | stores token/role; throws on failure |
| `logout()` | — | clears stored token/role |

### ApiClient
| Method | Input | Output |
|---|---|---|
| `get(path)` / `post(path, body)` / `put(path, body)` / `del(path)` | relative API path, optional body | parsed JSON response or thrown error (with status) |

### TaskDashboardPage / TaskForm / TaskList
| Method | Input | Output |
|---|---|---|
| `loadTasks()` | — | populates task list state |
| `submitTask(values)` | `{ title, description? }` | creates or updates a task, refreshes list |
| `deleteTask(id)` | — (after confirm) | removes task, refreshes list |

### AdminPanelPage / UserList / AllTasksList
| Method | Input | Output |
|---|---|---|
| `loadUsers()` | — | populates user list state |
| `loadAllTasks()` | — | populates all-tasks state |
| `changeRole(userId, role)` | — | updates a user's role, refreshes list |
| `deleteUser(userId)` | — (after confirm) | removes user, refreshes list |

### ProtectedRoute / RoleGuard
| Method | Input | Output |
|---|---|---|
| `render(children)` | `AuthContext` state | renders children, or redirects |

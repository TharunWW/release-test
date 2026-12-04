# Backend API — File to User Story Map

| File | Implements |
|---|---|
| `code/backend/package.json`, `.env.example`, `.gitignore` | Project scaffolding (all stories) |
| `code/backend/prisma/schema.prisma` | US-* domain entities: `User`, `Task`, `Role` enum, cascade delete |
| `code/backend/src/config/env.js` | Config loading for all stories |
| `code/backend/src/db/prismaClient.js` | Shared DB access for all stories |
| `code/backend/src/utils/passwordHasher.js` | Register/Login (BR-02, BR-05) |
| `code/backend/src/utils/tokenService.js` | Login/session (BR-06, BR-07) |
| `code/backend/tests/setupEnv.js` | Test infra support (all stories) |
| `code/backend/src/dataAccess/userDataAccess.js` | Register/Login, Admin user management (BR-01, BR-10–BR-12) |
| `code/backend/src/dataAccess/taskDataAccess.js` | User task CRUD, Admin view-all-tasks (BR-08–BR-10) |
| `code/backend/src/middleware/authMiddleware.js` | Auth-required routes (all protected stories) |
| `code/backend/src/middleware/roleMiddleware.js` | Admin-only routes |
| `code/backend/src/middleware/errorHandler.js` | Uniform error responses (all stories) |
| `code/backend/src/controllers/authController.js` | Register & Login stories (BR-01–BR-05) |
| `code/backend/src/controllers/taskController.js` | User task CRUD stories (BR-08, BR-09) |
| `code/backend/src/controllers/adminController.js` | Admin user/task management stories (BR-10–BR-14) |
| `code/backend/src/routes/authRoutes.js` | Register & Login routing |
| `code/backend/src/routes/taskRoutes.js` | Task CRUD routing |
| `code/backend/src/routes/adminRoutes.js` | Admin routing |
| `code/backend/src/routes/healthRoutes.js` | Ops/health check support |
| `code/backend/src/seed/adminSeeder.js` | Seeded admin account story (BR-15) |
| `code/backend/src/app.js` | Express app assembly (all stories) |
| `code/backend/src/index.js` | Server bootstrap incl. seeding (BR-15) |
| `code/backend/tests/**` | Test coverage for BR-01 through BR-15 |
| `code/backend/README.md` | Build/run documentation |
| `artifacts/build/backend-api/docs/api-reference.md` | API documentation |

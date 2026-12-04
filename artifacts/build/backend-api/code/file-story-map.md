# File to User Story Map — Backend API Unit

(Mirrors the map in `artifacts/build/plans/backend-api-code-generation-plan.md`, plus files discovered during generation — added as rows only, per Build phase rules.)

| File path | User stories |
|-----------|--------------|
| code/backend/package.json | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/.env.example | US-01: Register; US-02: Login; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/.gitignore | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/prisma/schema.prisma | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/config/env.js | US-01: Register; US-02: Login; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/db/prismaClient.js | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/utils/passwordHasher.js | US-01: Register; US-02: Login |
| code/backend/src/utils/tokenService.js | US-02: Login |
| code/backend/tests/setupEnv.js | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/tests/unit/passwordHasher.test.js | US-01: Register; US-02: Login |
| code/backend/tests/unit/tokenService.test.js | US-02: Login |
| code/backend/src/dataAccess/userDataAccess.js | US-01: Register; US-02: Login; US-07: View All Users; US-09: Change User Role; US-10: Delete User |
| code/backend/src/dataAccess/taskDataAccess.js | US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-08: View All Tasks |
| code/backend/src/middleware/authMiddleware.js | US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/middleware/roleMiddleware.js | US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/middleware/errorHandler.js | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/controllers/authController.js | US-01: Register; US-02: Login |
| code/backend/src/controllers/taskController.js | US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task |
| code/backend/src/controllers/adminController.js | US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/routes/authRoutes.js | US-01: Register; US-02: Login |
| code/backend/src/routes/taskRoutes.js | US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task |
| code/backend/src/routes/adminRoutes.js | US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/routes/healthRoutes.js | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/seed/adminSeeder.js | US-02: Login |
| code/backend/src/app.js | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/index.js | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/tests/unit/authController.test.js | US-01: Register; US-02: Login |
| code/backend/tests/unit/taskController.test.js | US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task |
| code/backend/tests/unit/adminController.test.js | US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/tests/unit/authMiddleware.test.js | US-02: Login |
| code/backend/tests/unit/roleMiddleware.test.js | US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/tests/unit/adminSeeder.test.js | US-02: Login |
| code/backend/tests/integration/auth.integration.test.js | US-01: Register; US-02: Login |
| code/backend/tests/integration/tasks.integration.test.js | US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task |
| code/backend/tests/integration/admin.integration.test.js | US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/README.md | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/README.md | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| artifacts/build/backend-api/docs/api-reference.md | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |

# File to User Story Map — Backend API

Every file generated under `code/backend/` for this unit, and the Functional/Non-Functional
Requirements (per `inception/units/unit-of-work-story-map.md`) it implements.

| File path | Functional Requirements |
|---|---|
| code/backend/package.json | FR-1 … FR-17; NFR-1, NFR-2, NFR-3 |
| code/backend/.env.example | NFR-2, NFR-3 |
| code/backend/.gitignore | NFR-1 |
| code/backend/src/config/db.js | NFR-3 — single SQLite file, no external DB server |
| code/backend/src/db/migrate.js | NFR-3 — single SQLite file, no external DB server |
| code/backend/src/dto/mappers.js | FR-5; FR-12 — strips password_hash from API responses |
| code/backend/src/utils/validators.js | NFR-4 — basic input validation |
| code/backend/src/repositories/userRepository.js | FR-2; FR-5; FR-6; FR-7; FR-8 |
| code/backend/src/repositories/leaveRequestRepository.js | FR-10; FR-12; FR-14; FR-15 |
| code/backend/tests/repositories/userRepository.test.js | FR-2; FR-5; FR-6; FR-7; FR-8 |
| code/backend/tests/repositories/leaveRequestRepository.test.js | FR-10; FR-12; FR-14; FR-15 |
| code/backend/src/errors/AppError.js | NFR-4 |
| code/backend/src/middleware/errorHandler.js | NFR-4 |
| code/backend/src/middleware/auth.js | FR-4; NFR-2 |
| code/backend/src/services/authService.js | FR-1; FR-2; FR-3; FR-9; NFR-1 |
| code/backend/src/services/userManagementService.js | FR-5; FR-6; FR-7; FR-8; FR-9 |
| code/backend/src/services/leaveRequestService.js | FR-10; FR-11; FR-12; FR-13; FR-14; FR-15; FR-16; FR-17 |
| code/backend/src/routes/authRoutes.js | FR-1; FR-2; FR-3; FR-4 |
| code/backend/src/routes/userRoutes.js | FR-5; FR-6; FR-7; FR-8; FR-4 |
| code/backend/src/routes/leaveRequestRoutes.js | FR-10; FR-12; FR-13; FR-14; FR-15; FR-16; FR-17; FR-4 |
| code/backend/src/app.js | FR-4; NFR-5 (CORS enablement) |
| code/backend/src/server.js | NFR-3 |
| code/backend/tests/services/authService.test.js | FR-1; FR-2; FR-3; FR-9 |
| code/backend/tests/services/userManagementService.test.js | FR-5; FR-6; FR-7; FR-8; FR-9 |
| code/backend/tests/services/leaveRequestService.test.js | FR-10; FR-11; FR-12; FR-13; FR-14; FR-15; FR-16; FR-17 |
| code/backend/tests/middleware/auth.test.js | FR-4; NFR-2 |
| code/backend/tests/routes/authRoutes.test.js | FR-1; FR-2; FR-3; FR-4 |
| code/backend/tests/routes/userRoutes.test.js | FR-5; FR-6; FR-7; FR-8; FR-4 |
| code/backend/tests/routes/leaveRequestRoutes.test.js | FR-10; FR-12; FR-13; FR-14; FR-15; FR-16; FR-17 |
| code/backend/README.md | FR-1 … FR-17 (setup/run instructions) |

**Total**: 27 `code/` files generated, matching the approved plan's self-check count.
Supporting documentation: `artifacts/build/backend-api/docs/api-documentation.md`.

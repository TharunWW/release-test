const express = require('express');
const cors = require('cors');

const { createUserRepository } = require('./repositories/userRepository');
const { createLeaveRequestRepository } = require('./repositories/leaveRequestRepository');
const { createAuthService } = require('./services/authService');
const { createUserManagementService } = require('./services/userManagementService');
const { createLeaveRequestService } = require('./services/leaveRequestService');
const { createAuthRoutes } = require('./routes/authRoutes');
const { createUserRoutes } = require('./routes/userRoutes');
const { createLeaveRequestRoutes } = require('./routes/leaveRequestRoutes');
const { errorHandler } = require('./middleware/errorHandler');

/**
 * Builds a fully-wired Express app against the given database handle.
 * Accepting `db` (and optional overrides) rather than reaching for globals/env
 * directly is what lets tests spin up an isolated app per test with an in-memory
 * database (see tests/routes/*.test.js) without touching the real dev database.
 *
 * jwtSecret is threaded through to every route factory (not just the token-issuing
 * AuthService) so that verifying a Bearer token always checks against THIS app
 * instance's configured secret, never process.env.JWT_SECRET directly — otherwise a
 * test app built with a different secret than the environment would reject every
 * valid token as 401 Invalid token.
 */
function createApp(db, options = {}) {
  const jwtSecret = options.jwtSecret || process.env.JWT_SECRET;
  const jwtExpiresIn = options.jwtExpiresIn || process.env.JWT_EXPIRES_IN || '24h';
  const corsOrigin = options.corsOrigin || process.env.CORS_ORIGIN || '*';

  if (!jwtSecret) {
    throw new Error('JWT_SECRET must be set (see .env.example)');
  }

  const userRepository = createUserRepository(db);
  const leaveRequestRepository = createLeaveRequestRepository(db);

  const authService = createAuthService(userRepository, { jwtSecret, jwtExpiresIn });
  const userManagementService = createUserManagementService(userRepository);
  const leaveRequestService = createLeaveRequestService(leaveRequestRepository);

  const app = express();
  app.use(cors({ origin: corsOrigin }));
  app.use(express.json());

  app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

  app.use('/api/auth', createAuthRoutes(authService, jwtSecret));
  app.use('/api/users', createUserRoutes(userManagementService, jwtSecret));
  app.use('/api/leave-requests', createLeaveRequestRoutes(leaveRequestService, jwtSecret));

  app.use((req, res) => {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } });
  });

  // Error handler must be registered last.
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };

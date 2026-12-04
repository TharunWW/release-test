const jwt = require('jsonwebtoken');
const { AppError } = require('../errors/AppError');

/**
 * verifyTokenWith (BR-T1, Process 3): returns a middleware that extracts and verifies
 * the Bearer JWT against the given secret, attaching { userId, role } to req.user on
 * success. Routes are built per-request-app with the app's own configured jwtSecret
 * (see app.js), so a test app created with a different secret than process.env.JWT_SECRET
 * verifies correctly instead of always falling back to the environment.
 */
function verifyTokenWith(jwtSecret) {
  return function (req, res, next) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return next(new AppError('UNAUTHORIZED', 401, 'Missing or malformed Authorization header'));
    }

    const token = header.slice('Bearer '.length).trim();

    try {
      const decoded = jwt.verify(token, jwtSecret);
      req.user = { userId: decoded.userId, role: decoded.role };
      return next();
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return next(new AppError('UNAUTHORIZED', 401, 'Token expired'));
      }
      return next(new AppError('UNAUTHORIZED', 401, 'Invalid token'));
    }
  };
}

/**
 * verifyToken: convenience default that verifies against process.env.JWT_SECRET.
 * Kept for direct unit-testing of the middleware in isolation
 * (tests/middleware/auth.test.js calls this directly without an app/secret context).
 * Routes wired through createApp use verifyTokenWith(jwtSecret) instead, so each app
 * instance verifies against its own configured secret.
 */
function verifyToken(req, res, next) {
  return verifyTokenWith(process.env.JWT_SECRET)(req, res, next);
}

/**
 * requireRole (BR-R1): authorization gate — must run after verifyToken/verifyTokenWith.
 */
function requireRole(allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new AppError('FORBIDDEN', 403, 'You do not have permission to perform this action'));
    }
    return next();
  };
}

module.exports = { verifyToken, verifyTokenWith, requireRole };

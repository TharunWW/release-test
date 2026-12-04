const jwt = require('jsonwebtoken');
const { AppError } = require('../errors/AppError');

/**
 * verifyToken (BR-T1, Process 3): extracts and verifies the Bearer JWT, attaching
 * { userId, role } to req.user on success.
 */
function verifyToken(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError('UNAUTHORIZED', 401, 'Missing or malformed Authorization header'));
  }

  const token = header.slice('Bearer '.length).trim();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { userId: decoded.userId, role: decoded.role };
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('UNAUTHORIZED', 401, 'Token expired'));
    }
    return next(new AppError('UNAUTHORIZED', 401, 'Invalid token'));
  }
}

/**
 * requireRole (BR-R1): authorization gate — must run after verifyToken.
 */
function requireRole(allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new AppError('FORBIDDEN', 403, 'You do not have permission to perform this action'));
    }
    return next();
  };
}

module.exports = { verifyToken, requireRole };

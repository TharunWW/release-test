const tokenService = require('../utils/tokenService');

/**
 * Verify the Authorization bearer token and attach { id, role } to req.user (BR-06, BR-07).
 * Any failure — missing header, malformed token, bad signature, or expiry — is rejected
 * identically with 401 (business-logic-model.md §3).
 */
function verifyToken(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: { message: 'Missing or invalid Authorization header' } });
  }

  const token = header.slice('Bearer '.length).trim();

  try {
    const decoded = tokenService.verify(token);
    req.user = { id: decoded.userId, role: decoded.role };
    return next();
  } catch (err) {
    return res.status(401).json({ error: { message: 'Invalid or expired token' } });
  }
}

module.exports = { verifyToken };

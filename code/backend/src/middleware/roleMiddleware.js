/**
 * Require the authenticated caller to hold the 'admin' role (BR-11). Must run after
 * authMiddleware.verifyToken, which populates req.user.
 */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: { message: 'Admin role required' } });
  }
  return next();
}

module.exports = { requireAdmin };

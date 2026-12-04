const jwt = require('jsonwebtoken');
const config = require('../config/env');

// BR-06: issued tokens expire after exactly 1 hour.
const TOKEN_EXPIRY = '1h';

/**
 * Issue a signed JWT carrying a snapshot of the user's id and role (BR-07).
 * @param {string} userId
 * @param {'user'|'admin'} role
 * @returns {string} signed JWT
 */
function issue(userId, role) {
  return jwt.sign({ userId, role }, config.jwtSecret, { expiresIn: TOKEN_EXPIRY });
}

/**
 * Verify and decode a JWT. Throws if the token is missing, malformed, signed with a
 * different secret, or expired (all treated identically by callers as "invalid").
 * @param {string} token
 * @returns {{ userId: string, role: 'user'|'admin', iat: number, exp: number }}
 */
function verify(token) {
  return jwt.verify(token, config.jwtSecret);
}

module.exports = { issue, verify, TOKEN_EXPIRY };

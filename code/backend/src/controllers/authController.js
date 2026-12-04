const userDataAccess = require('../dataAccess/userDataAccess');
const passwordHasher = require('../utils/passwordHasher');
const tokenService = require('../utils/tokenService');

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function toSafeUser(user) {
  return { id: user.id, email: user.email, role: user.role };
}

/**
 * POST /api/auth/register (US-01, BR-01, BR-03, BR-05).
 */
async function register(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (!email || typeof email !== 'string' || !password || typeof password !== 'string' || !password.trim()) {
      const err = new Error('Email and password are required');
      err.status = 400;
      throw err;
    }
    if (!isValidEmail(email)) {
      const err = new Error('Email format is invalid');
      err.status = 400;
      throw err;
    }

    const existing = await userDataAccess.findByEmail(email);
    if (existing) {
      const err = new Error('Email already registered');
      err.status = 409;
      throw err;
    }

    const passwordHash = await passwordHasher.hash(password);
    // Role is always hard-coded to 'user' here — no request field can elevate it (BR-03).
    const user = await userDataAccess.create({ email, passwordHash, role: 'user' });
    const token = tokenService.issue(user.id, user.role);

    return res.status(201).json({ token, user: toSafeUser(user) });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/auth/login (US-02, BR-04).
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
      const err = new Error('Invalid email or password');
      err.status = 401;
      throw err;
    }

    const user = await userDataAccess.findByEmail(email);
    if (!user) {
      const err = new Error('Invalid email or password');
      err.status = 401;
      throw err;
    }

    const passwordMatches = await passwordHasher.verify(password, user.passwordHash);
    if (!passwordMatches) {
      // Same generic message/status as "user not found" (BR-04) — never distinguishable.
      const err = new Error('Invalid email or password');
      err.status = 401;
      throw err;
    }

    const token = tokenService.issue(user.id, user.role);
    return res.status(200).json({ token, user: toSafeUser(user) });
  } catch (err) {
    return next(err);
  }
}

module.exports = { register, login };

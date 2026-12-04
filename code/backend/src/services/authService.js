const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { AppError } = require('../errors/AppError');
const { toUserDTO } = require('../dto/mappers');
const { isValidEmail, isValidPassword, isNonEmptyString } = require('../utils/validators');

const SALT_ROUNDS = 10;

/**
 * AuthService — Process 1 (registration / first-user-becomes-Admin bootstrap),
 * Process 2 (login). See business-logic-model.md and business-rules.md (BR-U1..BR-U3, BR-R3, BR-T1).
 */
function createAuthService(userRepository, { jwtSecret, jwtExpiresIn }) {
  if (!jwtSecret) {
    throw new Error('createAuthService requires a jwtSecret');
  }

  function issueToken(user) {
    return jwt.sign({ userId: user.id, role: user.role }, jwtSecret, {
      expiresIn: jwtExpiresIn || '24h',
    });
  }

  function register({ name, email, password }) {
    if (!isNonEmptyString(name, 100)) {
      throw new AppError('VALIDATION_ERROR', 400, 'Name is required');
    }
    if (!isValidEmail(email)) {
      throw new AppError('VALIDATION_ERROR', 400, 'A valid email is required');
    }
    if (!isValidPassword(password)) {
      throw new AppError('VALIDATION_ERROR', 400, 'Password must be at least 8 characters');
    }

    // BR-U3: email uniqueness check (case-insensitive, enforced again at the DB level).
    if (userRepository.findByEmail(email)) {
      throw new AppError('VALIDATION_ERROR', 400, 'Email already in use');
    }

    // BR-U1: first-user-becomes-Admin bootstrap.
    const role = userRepository.countAll() === 0 ? 'Admin' : 'Employee';
    const passwordHash = bcrypt.hashSync(password, SALT_ROUNDS);

    const user = userRepository.insert({
      name,
      email,
      password_hash: passwordHash,
      role,
      is_active: true,
    });

    const token = issueToken(user);
    return { user: toUserDTO(user), token };
  }

  function login({ email, password }) {
    const GENERIC_MESSAGE = 'Invalid email or password';

    const user = email ? userRepository.findByEmail(email) : null;
    if (!user) {
      throw new AppError('UNAUTHORIZED', 401, GENERIC_MESSAGE);
    }

    // BR-R3: deactivated users are denied, same generic message (don't reveal state).
    if (!user.is_active) {
      throw new AppError('UNAUTHORIZED', 401, GENERIC_MESSAGE);
    }

    const matches = bcrypt.compareSync(password || '', user.password_hash);
    if (!matches) {
      throw new AppError('UNAUTHORIZED', 401, GENERIC_MESSAGE);
    }

    const token = issueToken(user);
    return { user: toUserDTO(user), token };
  }

  function getCurrentUser(userId) {
    const user = userRepository.findById(userId);
    if (!user) {
      throw new AppError('NOT_FOUND', 404, 'User not found');
    }
    return toUserDTO(user);
  }

  return { register, login, getCurrentUser };
}

module.exports = { createAuthService };

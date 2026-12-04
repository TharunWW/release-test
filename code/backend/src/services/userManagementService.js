const bcrypt = require('bcryptjs');
const { AppError } = require('../errors/AppError');
const { toUserDTO } = require('../dto/mappers');
const { isValidEmail, isValidPassword, isNonEmptyString, isValidRole } = require('../utils/validators');

const SALT_ROUNDS = 10;

/**
 * UserManagementService — Process 4. All callers are already gated to Admin role
 * by route-level middleware (requireRole(['Admin'])) before reaching here.
 */
function createUserManagementService(userRepository) {
  function listUsers() {
    return userRepository.findAll().map(toUserDTO);
  }

  function createUser({ name, email, password, role }) {
    if (!isNonEmptyString(name, 100)) {
      throw new AppError('VALIDATION_ERROR', 400, 'Name is required');
    }
    if (!isValidEmail(email)) {
      throw new AppError('VALIDATION_ERROR', 400, 'A valid email is required');
    }
    if (!isValidPassword(password)) {
      throw new AppError('VALIDATION_ERROR', 400, 'Password must be at least 8 characters');
    }
    if (!isValidRole(role)) {
      throw new AppError('VALIDATION_ERROR', 400, 'Invalid role');
    }
    if (userRepository.findByEmail(email)) {
      throw new AppError('VALIDATION_ERROR', 400, 'Email already in use');
    }

    const passwordHash = bcrypt.hashSync(password, SALT_ROUNDS);
    const user = userRepository.insert({
      name,
      email,
      password_hash: passwordHash,
      role,
      is_active: true,
    });
    return toUserDTO(user);
  }

  function updateUser(userId, changes = {}) {
    const existing = userRepository.findById(userId);
    if (!existing) {
      throw new AppError('NOT_FOUND', 404, 'User not found');
    }

    const updates = {};

    if (changes.name !== undefined) {
      if (!isNonEmptyString(changes.name, 100)) {
        throw new AppError('VALIDATION_ERROR', 400, 'Name is required');
      }
      updates.name = changes.name;
    }

    if (changes.email !== undefined) {
      if (!isValidEmail(changes.email)) {
        throw new AppError('VALIDATION_ERROR', 400, 'A valid email is required');
      }
      const existingByEmail = userRepository.findByEmail(changes.email);
      if (existingByEmail && existingByEmail.id !== userId) {
        throw new AppError('VALIDATION_ERROR', 400, 'Email already in use');
      }
      updates.email = changes.email;
    }

    if (changes.role !== undefined) {
      if (!isValidRole(changes.role)) {
        throw new AppError('VALIDATION_ERROR', 400, 'Invalid role');
      }
      updates.role = changes.role;
    }

    const updated = userRepository.update(userId, updates);
    return toUserDTO(updated);
  }

  function deactivateUser(userId) {
    const existing = userRepository.findById(userId);
    if (!existing) {
      throw new AppError('NOT_FOUND', 404, 'User not found');
    }
    // BR-U5: deactivation never deletes/anonymizes history.
    const updated = userRepository.update(userId, { is_active: false });
    return toUserDTO(updated);
  }

  return { listUsers, createUser, updateUser, deactivateUser };
}

module.exports = { createUserManagementService };

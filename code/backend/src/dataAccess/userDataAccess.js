const prisma = require('../db/prismaClient');

/**
 * Normalize an email for case-insensitive lookups/storage (BR-01).
 * @param {string} email
 * @returns {string}
 */
function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

/**
 * Create a new user record.
 * @param {{ email: string, passwordHash: string, role: 'user'|'admin' }} data
 * @returns {Promise<object>} created User
 */
async function create({ email, passwordHash, role }) {
  return prisma.user.create({
    data: { email: normalizeEmail(email), passwordHash, role },
  });
}

/**
 * Find a user by email (case-insensitive, BR-01).
 * @param {string} email
 * @returns {Promise<object|null>}
 */
async function findByEmail(email) {
  return prisma.user.findUnique({ where: { email: normalizeEmail(email) } });
}

/**
 * Find a user by id.
 * @param {string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  return prisma.user.findUnique({ where: { id } });
}

/**
 * List every user in the system.
 * @returns {Promise<object[]>}
 */
async function findAll() {
  return prisma.user.findMany({ orderBy: { createdAt: 'asc' } });
}

/**
 * Count users currently holding the 'admin' role (BR-12 zero-admin safeguard).
 * @returns {Promise<number>}
 */
async function countAdmins() {
  return prisma.user.count({ where: { role: 'admin' } });
}

/**
 * Update a user's role.
 * @param {string} id
 * @param {'user'|'admin'} role
 * @returns {Promise<object>}
 */
async function updateRole(id, role) {
  return prisma.user.update({ where: { id }, data: { role } });
}

/**
 * Delete a user by id. Cascades to owned tasks via the Prisma relation (BR-13).
 * @param {string} id
 * @returns {Promise<object>} the deleted User record
 */
async function deleteById(id) {
  return prisma.user.delete({ where: { id } });
}

module.exports = {
  normalizeEmail,
  create,
  findByEmail,
  findById,
  findAll,
  countAdmins,
  updateRole,
  deleteById,
};

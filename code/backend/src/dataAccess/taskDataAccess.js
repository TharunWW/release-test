const prisma = require('../db/prismaClient');

/**
 * Create a new task owned by the given user.
 * @param {{ title: string, description?: string, ownerId: string }} data
 * @returns {Promise<object>}
 */
async function create({ title, description, ownerId }) {
  return prisma.task.create({
    data: { title, description: description ?? null, ownerId },
  });
}

/**
 * List every task owned by the given user (US-04 — strictly scoped, BR-08).
 * @param {string} ownerId
 * @returns {Promise<object[]>}
 */
async function findAllByOwner(ownerId) {
  return prisma.task.findMany({ where: { ownerId }, orderBy: { createdAt: 'desc' } });
}

/**
 * List every task in the system, joined with the owner's email (admin-only, US-08).
 * @returns {Promise<object[]>}
 */
async function findAllWithOwner() {
  const tasks = await prisma.task.findMany({
    orderBy: { createdAt: 'desc' },
    include: { owner: { select: { email: true } } },
  });
  return tasks.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    ownerId: t.ownerId,
    ownerEmail: t.owner.email,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
  }));
}

/**
 * Find a single task by id.
 * @param {string} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  return prisma.task.findUnique({ where: { id } });
}

/**
 * Update a task's mutable fields.
 * @param {string} id
 * @param {{ title?: string, description?: string }} fields
 * @returns {Promise<object>}
 */
async function update(id, fields) {
  return prisma.task.update({ where: { id }, data: fields });
}

/**
 * Delete a task by id.
 * @param {string} id
 * @returns {Promise<void>}
 */
async function deleteById(id) {
  await prisma.task.delete({ where: { id } });
}

module.exports = { create, findAllByOwner, findAllWithOwner, findById, update, deleteById };

const prisma = require('../db/prismaClient');

/**
 * Build a { taskId -> rating } lookup of the caller's own feedback for the given tasks.
 * @param {string[]} taskIds
 * @param {string|undefined} callerId
 * @returns {Promise<Map<string, number>>}
 */
async function myRatingsFor(taskIds, callerId) {
  if (!callerId || taskIds.length === 0) return new Map();
  const rows = await prisma.feedback.findMany({
    where: { userId: callerId, taskId: { in: taskIds } },
    select: { taskId: true, rating: true },
  });
  return new Map(rows.map((r) => [r.taskId, r.rating]));
}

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
 * v2: each task carries `myRating` (the caller's own rating, or null).
 * @param {string} ownerId
 * @param {string} [callerId]
 * @returns {Promise<object[]>}
 */
async function findAllByOwner(ownerId, callerId) {
  const tasks = await prisma.task.findMany({ where: { ownerId }, orderBy: { createdAt: 'desc' } });
  const ratings = await myRatingsFor(tasks.map((t) => t.id), callerId);
  return tasks.map((t) => ({ ...t, myRating: ratings.get(t.id) ?? null }));
}

/**
 * List every task in the system, joined with the owner's email (admin-only, US-08).
 * v2: each task carries `myRating` (the calling admin's own rating, or null).
 * @param {string} [callerId]
 * @returns {Promise<object[]>}
 */
async function findAllWithOwner(callerId) {
  const tasks = await prisma.task.findMany({
    orderBy: { createdAt: 'desc' },
    include: { owner: { select: { email: true } } },
  });
  const ratings = await myRatingsFor(tasks.map((t) => t.id), callerId);
  return tasks.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    ownerId: t.ownerId,
    ownerEmail: t.owner.email,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
    myRating: ratings.get(t.id) ?? null,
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
 * Delete a task by id (related feedback is removed by the DB cascade, BR-19).
 * @param {string} id
 * @returns {Promise<void>}
 */
async function deleteById(id) {
  await prisma.task.delete({ where: { id } });
}

module.exports = { create, findAllByOwner, findAllWithOwner, findById, update, deleteById };

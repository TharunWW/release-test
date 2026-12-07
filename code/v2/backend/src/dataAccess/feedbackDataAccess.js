const prisma = require('../db/prismaClient');

/**
 * Create or update the caller's single rating for a task (BR-17: one entry per user per task).
 * @param {{ taskId: string, userId: string, rating: number }} data
 * @returns {Promise<object>}
 */
async function upsert({ taskId, userId, rating }) {
  return prisma.feedback.upsert({
    where: { taskId_userId: { taskId, userId } },
    create: { taskId, userId, rating },
    update: { rating },
  });
}

/**
 * Find the caller's own feedback on a task, or null if none.
 * @param {string} taskId
 * @param {string} userId
 * @returns {Promise<object|null>}
 */
async function findByTaskAndUser(taskId, userId) {
  return prisma.feedback.findUnique({
    where: { taskId_userId: { taskId, userId } },
  });
}

/**
 * List all feedback with task title and user email, newest first (admin-only, US-13).
 * @returns {Promise<object[]>}
 */
async function findAllWithDetails() {
  const rows = await prisma.feedback.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      task: { select: { title: true } },
      user: { select: { email: true } },
    },
  });
  return rows.map((f) => ({
    id: f.id,
    taskId: f.taskId,
    taskTitle: f.task.title,
    userId: f.userId,
    userEmail: f.user.email,
    rating: f.rating,
    createdAt: f.createdAt,
    updatedAt: f.updatedAt,
  }));
}

module.exports = { upsert, findByTaskAndUser, findAllWithDetails };

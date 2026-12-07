jest.mock('../../src/db/prismaClient', () => ({
  feedback: {
    upsert: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
  },
}));

const prisma = require('../../src/db/prismaClient');
const feedbackDataAccess = require('../../src/dataAccess/feedbackDataAccess');

describe('feedbackDataAccess', () => {
  beforeEach(() => jest.clearAllMocks());

  it('upsert keys on the (taskId, userId) pair (BR-17)', async () => {
    prisma.feedback.upsert.mockResolvedValue({ id: 'f1', rating: 4 });

    const result = await feedbackDataAccess.upsert({ taskId: 't1', userId: 'u1', rating: 4 });

    expect(prisma.feedback.upsert).toHaveBeenCalledWith({
      where: { taskId_userId: { taskId: 't1', userId: 'u1' } },
      create: { taskId: 't1', userId: 'u1', rating: 4 },
      update: { rating: 4 },
    });
    expect(result).toEqual({ id: 'f1', rating: 4 });
  });

  it('findByTaskAndUser returns null when no entry exists', async () => {
    prisma.feedback.findUnique.mockResolvedValue(null);

    const result = await feedbackDataAccess.findByTaskAndUser('t1', 'u1');

    expect(prisma.feedback.findUnique).toHaveBeenCalledWith({
      where: { taskId_userId: { taskId: 't1', userId: 'u1' } },
    });
    expect(result).toBeNull();
  });

  it('findAllWithDetails flattens task title and user email, newest first (US-13)', async () => {
    const now = new Date();
    prisma.feedback.findMany.mockResolvedValue([
      {
        id: 'f1',
        taskId: 't1',
        userId: 'u1',
        rating: 5,
        createdAt: now,
        updatedAt: now,
        task: { title: 'Write docs' },
        user: { email: 'a@example.com' },
      },
    ]);

    const result = await feedbackDataAccess.findAllWithDetails();

    expect(prisma.feedback.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { createdAt: 'desc' } })
    );
    expect(result).toEqual([
      {
        id: 'f1',
        taskId: 't1',
        taskTitle: 'Write docs',
        userId: 'u1',
        userEmail: 'a@example.com',
        rating: 5,
        createdAt: now,
        updatedAt: now,
      },
    ]);
  });
});

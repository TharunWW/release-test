jest.mock('../../src/dataAccess/taskDataAccess');
jest.mock('../../src/dataAccess/feedbackDataAccess');

const request = require('supertest');
const taskDataAccess = require('../../src/dataAccess/taskDataAccess');
const feedbackDataAccess = require('../../src/dataAccess/feedbackDataAccess');
const tokenService = require('../../src/utils/tokenService');
const createApp = require('../../src/app');

const app = createApp();

function authHeaderFor(userId, role = 'user') {
  return `Bearer ${tokenService.issue(userId, role)}`;
}

describe('Feedback API (integration)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('PUT /api/tasks/:taskId/feedback rejects unauthenticated calls with 401', async () => {
    const res = await request(app).put('/api/tasks/t1/feedback').send({ rating: 4 });
    expect(res.status).toBe(401);
  });

  it('PUT saves the caller rating for their own task', async () => {
    taskDataAccess.findById.mockResolvedValue({ id: 't1', ownerId: 'u1' });
    feedbackDataAccess.upsert.mockResolvedValue({ id: 'f1', taskId: 't1', userId: 'u1', rating: 4 });

    const res = await request(app)
      .put('/api/tasks/t1/feedback')
      .set('Authorization', authHeaderFor('u1'))
      .send({ rating: 4 });

    expect(res.status).toBe(200);
    expect(res.body.feedback.rating).toBe(4);
    expect(feedbackDataAccess.upsert).toHaveBeenCalledWith({ taskId: 't1', userId: 'u1', rating: 4 });
  });

  it('PUT rejects an out-of-range rating with 400', async () => {
    const res = await request(app)
      .put('/api/tasks/t1/feedback')
      .set('Authorization', authHeaderFor('u1'))
      .send({ rating: 9 });

    expect(res.status).toBe(400);
  });

  it("PUT returns 403 on another user's task for a non-admin", async () => {
    taskDataAccess.findById.mockResolvedValue({ id: 't1', ownerId: 'u2' });

    const res = await request(app)
      .put('/api/tasks/t1/feedback')
      .set('Authorization', authHeaderFor('u1'))
      .send({ rating: 3 });

    expect(res.status).toBe(403);
  });

  it('PUT returns 404 for a missing task', async () => {
    taskDataAccess.findById.mockResolvedValue(null);

    const res = await request(app)
      .put('/api/tasks/missing/feedback')
      .set('Authorization', authHeaderFor('u1'))
      .send({ rating: 3 });

    expect(res.status).toBe(404);
  });

  it('GET returns the caller own feedback, or null', async () => {
    taskDataAccess.findById.mockResolvedValue({ id: 't1', ownerId: 'u1' });
    feedbackDataAccess.findByTaskAndUser.mockResolvedValue(null);

    const res = await request(app)
      .get('/api/tasks/t1/feedback')
      .set('Authorization', authHeaderFor('u1'));

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ feedback: null });
  });

  it('GET /api/admin/feedback returns 403 for a non-admin', async () => {
    const res = await request(app)
      .get('/api/admin/feedback')
      .set('Authorization', authHeaderFor('u1', 'user'));

    expect(res.status).toBe(403);
  });

  it('GET /api/admin/feedback returns the list for an admin', async () => {
    feedbackDataAccess.findAllWithDetails.mockResolvedValue([
      { id: 'f1', taskId: 't1', taskTitle: 'T', userId: 'u1', userEmail: 'a@test.com', rating: 5 },
    ]);

    const res = await request(app)
      .get('/api/admin/feedback')
      .set('Authorization', authHeaderFor('admin1', 'admin'));

    expect(res.status).toBe(200);
    expect(res.body.feedback).toHaveLength(1);
  });
});

jest.mock('../../src/dataAccess/taskDataAccess');

const request = require('supertest');
const taskDataAccess = require('../../src/dataAccess/taskDataAccess');
const tokenService = require('../../src/utils/tokenService');
const createApp = require('../../src/app');

const app = createApp();

function authHeaderFor(userId, role = 'user') {
  const token = tokenService.issue(userId, role);
  return `Bearer ${token}`;
}

describe('Tasks API (integration)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('rejects requests without a token with 401', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(401);
  });

  it("GET /api/tasks returns only the caller's own tasks", async () => {
    taskDataAccess.findAllByOwner.mockResolvedValue([{ id: 't1', title: 'Mine', ownerId: 'u1' }]);

    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', authHeaderFor('u1'));

    expect(res.status).toBe(200);
    expect(taskDataAccess.findAllByOwner).toHaveBeenCalledWith('u1', 'u1');
  });

  it('PUT /api/tasks/:id returns 403 when the caller does not own the task (BR-08)', async () => {
    taskDataAccess.findById.mockResolvedValue({ id: 't1', ownerId: 'u2' });

    const res = await request(app)
      .put('/api/tasks/t1')
      .set('Authorization', authHeaderFor('u1'))
      .send({ title: 'Hacked' });

    expect(res.status).toBe(403);
  });

  it('DELETE /api/tasks/:id succeeds for the owner', async () => {
    taskDataAccess.findById.mockResolvedValue({ id: 't1', ownerId: 'u1' });
    taskDataAccess.deleteById.mockResolvedValue();

    const res = await request(app)
      .delete('/api/tasks/t1')
      .set('Authorization', authHeaderFor('u1'));

    expect(res.status).toBe(204);
  });
});

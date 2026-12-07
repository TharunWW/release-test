jest.mock('../../src/dataAccess/userDataAccess');
jest.mock('../../src/dataAccess/taskDataAccess');

const request = require('supertest');
const userDataAccess = require('../../src/dataAccess/userDataAccess');
const taskDataAccess = require('../../src/dataAccess/taskDataAccess');
const tokenService = require('../../src/utils/tokenService');
const createApp = require('../../src/app');

const app = createApp();

function authHeaderFor(userId, role) {
  const token = tokenService.issue(userId, role);
  return `Bearer ${token}`;
}

describe('Admin API (integration)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('rejects a non-admin caller with 403 (BR-11)', async () => {
    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', authHeaderFor('u1', 'user'));

    expect(res.status).toBe(403);
  });

  it('rejects an unauthenticated caller with 401', async () => {
    const res = await request(app).get('/api/admin/users');
    expect(res.status).toBe(401);
  });

  it('GET /api/admin/users returns all users for an admin caller', async () => {
    userDataAccess.findAll.mockResolvedValue([{ id: '1', email: 'a@test.com', role: 'user' }]);

    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', authHeaderFor('admin1', 'admin'));

    expect(res.status).toBe(200);
    expect(res.body.users).toHaveLength(1);
  });

  it('GET /api/admin/tasks returns all tasks for an admin caller', async () => {
    taskDataAccess.findAllWithOwner.mockResolvedValue([
      { id: 't1', title: 'T', ownerId: 'u1', ownerEmail: 'a@test.com' },
    ]);

    const res = await request(app)
      .get('/api/admin/tasks')
      .set('Authorization', authHeaderFor('admin1', 'admin'));

    expect(res.status).toBe(200);
  });

  it('PATCH /api/admin/users/:id/role blocks demoting the last admin (BR-12)', async () => {
    userDataAccess.findById.mockResolvedValue({ id: 'admin1', role: 'admin' });
    userDataAccess.countAdmins.mockResolvedValue(1);

    const res = await request(app)
      .patch('/api/admin/users/admin1/role')
      .set('Authorization', authHeaderFor('admin1', 'admin'))
      .send({ role: 'user' });

    expect(res.status).toBe(400);
  });

  it('DELETE /api/admin/users/:id cascades and returns 204 for a non-admin target', async () => {
    userDataAccess.findById.mockResolvedValue({ id: 'u2', role: 'user' });
    userDataAccess.deleteById.mockResolvedValue();

    const res = await request(app)
      .delete('/api/admin/users/u2')
      .set('Authorization', authHeaderFor('admin1', 'admin'));

    expect(res.status).toBe(204);
  });
});

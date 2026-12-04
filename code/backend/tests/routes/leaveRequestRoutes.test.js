const request = require('supertest');
const { createDb } = require('../../src/config/db');
const { migrate } = require('../../src/db/migrate');
const { createApp } = require('../../src/app');

describe('Leave request routes', () => {
  let app;
  let employeeToken;
  let managerToken;

  beforeEach(async () => {
    const db = createDb(':memory:');
    migrate(db);
    app = createApp(db, { jwtSecret: 'test-secret', jwtExpiresIn: '1h', corsOrigin: '*' });

    const adminRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Admin', email: 'admin@example.com', password: 'password1' });
    const adminToken = adminRes.body.token;

    await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Mandy Manager', email: 'manager@example.com', password: 'password1', role: 'Manager' });
    const managerLoginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'manager@example.com', password: 'password1' });
    managerToken = managerLoginRes.body.token;

    const employeeRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Eddie Employee', email: 'eddie@example.com', password: 'password1' });
    employeeToken = employeeRes.body.token;
  });

  test('Employee can submit a leave request (FR-10)', async () => {
    const res = await request(app)
      .post('/api/leave-requests')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ startDate: '2026-12-10', endDate: '2026-12-12', reason: 'Family trip' });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('Pending');
  });

  test('rejects a past-dated leave request (BR-L2)', async () => {
    const res = await request(app)
      .post('/api/leave-requests')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ startDate: '2020-01-01', endDate: '2020-01-02', reason: 'Trip' });
    expect(res.status).toBe(400);
  });

  test('Employee sees only their own requests (FR-12, BR-R2)', async () => {
    await request(app)
      .post('/api/leave-requests')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ startDate: '2026-12-10', endDate: '2026-12-12', reason: 'Trip' });
    const res = await request(app).get('/api/leave-requests').set('Authorization', `Bearer ${employeeToken}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  test('Manager sees all requests (FR-14)', async () => {
    await request(app)
      .post('/api/leave-requests')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ startDate: '2026-12-10', endDate: '2026-12-12', reason: 'Trip' });
    const res = await request(app).get('/api/leave-requests').set('Authorization', `Bearer ${managerToken}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  test('Employee cannot approve a request (role gating)', async () => {
    const createRes = await request(app)
      .post('/api/leave-requests')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ startDate: '2026-12-10', endDate: '2026-12-12', reason: 'Trip' });
    const res = await request(app)
      .patch(`/api/leave-requests/${createRes.body.id}/approve`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({});
    expect(res.status).toBe(403);
  });

  test('Manager can approve a Pending request with a comment (FR-15, FR-16)', async () => {
    const createRes = await request(app)
      .post('/api/leave-requests')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ startDate: '2026-12-10', endDate: '2026-12-12', reason: 'Trip' });
    const res = await request(app)
      .patch(`/api/leave-requests/${createRes.body.id}/approve`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ managerComment: 'Approved, enjoy!' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Approved');
    expect(res.body.manager_comment).toBe('Approved, enjoy!');
  });

  test('Manager can reject a Pending request', async () => {
    const createRes = await request(app)
      .post('/api/leave-requests')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ startDate: '2026-12-10', endDate: '2026-12-12', reason: 'Trip' });
    const res = await request(app)
      .patch(`/api/leave-requests/${createRes.body.id}/reject`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({});
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Rejected');
  });

  test('cannot re-decide an already-decided request (FR-17, BR-L5)', async () => {
    const createRes = await request(app)
      .post('/api/leave-requests')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ startDate: '2026-12-10', endDate: '2026-12-12', reason: 'Trip' });
    await request(app)
      .patch(`/api/leave-requests/${createRes.body.id}/approve`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({});
    const res = await request(app)
      .patch(`/api/leave-requests/${createRes.body.id}/reject`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({});
    expect(res.status).toBe(409);
  });
});

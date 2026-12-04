const request = require('supertest');
const { createDb } = require('../../src/config/db');
const { migrate } = require('../../src/db/migrate');
const { createApp } = require('../../src/app');

describe('User management routes', () => {
  let app;
  let adminToken;

  beforeEach(async () => {
    const db = createDb(':memory:');
    migrate(db);
    app = createApp(db, { jwtSecret: 'test-secret', jwtExpiresIn: '1h', corsOrigin: '*' });
    const adminRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Admin', email: 'admin@example.com', password: 'password1' });
    adminToken = adminRes.body.token;
  });

  test('Admin can list users (FR-5)', async () => {
    const res = await request(app).get('/api/users').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  test('Non-admin cannot list users (FR-4 role gating)', async () => {
    await request(app).post('/api/auth/register').send({ name: 'Bob', email: 'bob@example.com', password: 'password1' });
    const loginRes = await request(app).post('/api/auth/login').send({ email: 'bob@example.com', password: 'password1' });
    const res = await request(app).get('/api/users').set('Authorization', `Bearer ${loginRes.body.token}`);
    expect(res.status).toBe(403);
  });

  test('Admin can create a user with an explicit role (FR-6)', async () => {
    const res = await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Carol', email: 'carol@example.com', password: 'password1', role: 'Manager' });
    expect(res.status).toBe(201);
    expect(res.body.role).toBe('Manager');
  });

  test("Admin can edit a user's role (FR-7)", async () => {
    const createRes = await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Carol', email: 'carol@example.com', password: 'password1', role: 'Employee' });
    const res = await request(app)
      .put(`/api/users/${createRes.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'Manager' });
    expect(res.status).toBe(200);
    expect(res.body.role).toBe('Manager');
  });

  test('Admin can deactivate a user (FR-8)', async () => {
    const createRes = await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Carol', email: 'carol@example.com', password: 'password1', role: 'Employee' });
    const res = await request(app)
      .patch(`/api/users/${createRes.body.id}/deactivate`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.is_active).toBe(false);
  });

  test('Deactivated user cannot log in (FR-9)', async () => {
    const createRes = await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Carol', email: 'carol@example.com', password: 'password1', role: 'Employee' });
    await request(app).patch(`/api/users/${createRes.body.id}/deactivate`).set('Authorization', `Bearer ${adminToken}`);
    const loginRes = await request(app).post('/api/auth/login').send({ email: 'carol@example.com', password: 'password1' });
    expect(loginRes.status).toBe(401);
  });
});

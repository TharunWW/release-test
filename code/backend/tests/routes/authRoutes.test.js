const request = require('supertest');
const { createDb } = require('../../src/config/db');
const { migrate } = require('../../src/db/migrate');
const { createApp } = require('../../src/app');

describe('Auth routes', () => {
  let app;

  beforeEach(() => {
    const db = createDb(':memory:');
    migrate(db);
    app = createApp(db, { jwtSecret: 'test-secret', jwtExpiresIn: '1h', corsOrigin: '*' });
  });

  test('first registered user becomes Admin (FR-2)', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Alice', email: 'alice@example.com', password: 'password1' });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('Admin');
    expect(res.body.token).toBeDefined();
  });

  test('second registered user becomes Employee (FR-3)', async () => {
    await request(app).post('/api/auth/register').send({ name: 'Alice', email: 'alice@example.com', password: 'password1' });
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Bob', email: 'bob@example.com', password: 'password1' });
    expect(res.body.user.role).toBe('Employee');
  });

  test('registration rejects a short password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Alice', email: 'alice@example.com', password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  test('login returns a token for valid credentials', async () => {
    await request(app).post('/api/auth/register').send({ name: 'Alice', email: 'alice@example.com', password: 'password1' });
    const res = await request(app).post('/api/auth/login').send({ email: 'alice@example.com', password: 'password1' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('login rejects the wrong password', async () => {
    await request(app).post('/api/auth/register').send({ name: 'Alice', email: 'alice@example.com', password: 'password1' });
    const res = await request(app).post('/api/auth/login').send({ email: 'alice@example.com', password: 'wrongpass' });
    expect(res.status).toBe(401);
  });

  test('GET /api/auth/me returns the authenticated user', async () => {
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Alice', email: 'alice@example.com', password: 'password1' });
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${registerRes.body.token}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe('alice@example.com');
  });

  test('GET /api/auth/me without a token is rejected (FR-4)', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

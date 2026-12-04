jest.mock('../../src/dataAccess/userDataAccess');

const request = require('supertest');
const userDataAccess = require('../../src/dataAccess/userDataAccess');
const passwordHasher = require('../../src/utils/passwordHasher');
const createApp = require('../../src/app');

const app = createApp();

describe('Auth API (integration)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('POST /api/auth/register creates a user and returns a token', async () => {
    userDataAccess.findByEmail.mockResolvedValue(null);
    userDataAccess.create.mockResolvedValue({ id: '1', email: 'new@test.com', role: 'user' });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'new@test.com', password: 'secret123' });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('user');
  });

  it('POST /api/auth/register rejects a duplicate email with 409', async () => {
    userDataAccess.findByEmail.mockResolvedValue({ id: '1' });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'exists@test.com', password: 'secret123' });

    expect(res.status).toBe(409);
  });

  it('POST /api/auth/login returns a token on valid credentials', async () => {
    const passwordHash = await passwordHasher.hash('secret123');
    userDataAccess.findByEmail.mockResolvedValue({
      id: '1', email: 'user@test.com', role: 'user', passwordHash,
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user@test.com', password: 'secret123' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('POST /api/auth/login returns identical 401 for unknown email and wrong password (BR-04)', async () => {
    userDataAccess.findByEmail.mockResolvedValue(null);
    const resUnknown = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@test.com', password: 'whatever' });

    const passwordHash = await passwordHasher.hash('correct-password');
    userDataAccess.findByEmail.mockResolvedValue({
      id: '1', email: 'user@test.com', role: 'user', passwordHash,
    });
    const resWrongPw = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user@test.com', password: 'wrong-password' });

    expect(resUnknown.status).toBe(401);
    expect(resWrongPw.status).toBe(401);
    expect(resUnknown.body).toEqual(resWrongPw.body);
  });
});

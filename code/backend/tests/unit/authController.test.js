jest.mock('../../src/dataAccess/userDataAccess');
jest.mock('../../src/utils/passwordHasher');
jest.mock('../../src/utils/tokenService');

const userDataAccess = require('../../src/dataAccess/userDataAccess');
const passwordHasher = require('../../src/utils/passwordHasher');
const tokenService = require('../../src/utils/tokenService');
const authController = require('../../src/controllers/authController');

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  return res;
}

describe('authController.register', () => {
  beforeEach(() => jest.clearAllMocks());

  it('rejects missing email/password with 400', async () => {
    const req = { body: {} };
    const res = mockRes();
    const next = jest.fn();

    await authController.register(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(next.mock.calls[0][0].status).toBe(400);
  });

  it('rejects invalid email format with 400', async () => {
    const req = { body: { email: 'not-an-email', password: 'secret' } };
    const res = mockRes();
    const next = jest.fn();

    await authController.register(req, res, next);

    expect(next.mock.calls[0][0].status).toBe(400);
  });

  it('rejects duplicate email with 409 (BR-01)', async () => {
    userDataAccess.findByEmail.mockResolvedValue({ id: '1' });
    const req = { body: { email: 'user@test.com', password: 'secret' } };
    const res = mockRes();
    const next = jest.fn();

    await authController.register(req, res, next);

    expect(next.mock.calls[0][0].status).toBe(409);
  });

  it('creates user with role=user and returns 201 + token (BR-03, BR-05)', async () => {
    userDataAccess.findByEmail.mockResolvedValue(null);
    passwordHasher.hash.mockResolvedValue('hashed');
    userDataAccess.create.mockResolvedValue({ id: '1', email: 'user@test.com', role: 'user' });
    tokenService.issue.mockReturnValue('signed-jwt');

    const req = { body: { email: 'user@test.com', password: 'secret', role: 'admin' } };
    const res = mockRes();
    const next = jest.fn();

    await authController.register(req, res, next);

    expect(userDataAccess.create).toHaveBeenCalledWith(
      expect.objectContaining({ role: 'user' })
    );
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      token: 'signed-jwt',
      user: { id: '1', email: 'user@test.com', role: 'user' },
    });
  });
});

describe('authController.login', () => {
  beforeEach(() => jest.clearAllMocks());

  it('rejects unknown email with generic 401 (BR-04)', async () => {
    userDataAccess.findByEmail.mockResolvedValue(null);
    const req = { body: { email: 'nobody@test.com', password: 'secret' } };
    const res = mockRes();
    const next = jest.fn();

    await authController.login(req, res, next);

    const err = next.mock.calls[0][0];
    expect(err.status).toBe(401);
    expect(err.message).toBe('Invalid email or password');
  });

  it('rejects wrong password with the identical generic 401 (BR-04)', async () => {
    userDataAccess.findByEmail.mockResolvedValue({ id: '1', passwordHash: 'hashed' });
    passwordHasher.verify.mockResolvedValue(false);
    const req = { body: { email: 'user@test.com', password: 'wrong' } };
    const res = mockRes();
    const next = jest.fn();

    await authController.login(req, res, next);

    const err = next.mock.calls[0][0];
    expect(err.status).toBe(401);
    expect(err.message).toBe('Invalid email or password');
  });

  it('returns 200 + token on success', async () => {
    userDataAccess.findByEmail.mockResolvedValue({
      id: '1', email: 'user@test.com', role: 'user', passwordHash: 'hashed',
    });
    passwordHasher.verify.mockResolvedValue(true);
    tokenService.issue.mockReturnValue('signed-jwt');

    const req = { body: { email: 'user@test.com', password: 'secret' } };
    const res = mockRes();
    const next = jest.fn();

    await authController.login(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      token: 'signed-jwt',
      user: { id: '1', email: 'user@test.com', role: 'user' },
    });
  });
});

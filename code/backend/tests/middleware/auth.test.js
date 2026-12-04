const jwt = require('jsonwebtoken');
const { verifyToken, requireRole } = require('../../src/middleware/auth');

const JWT_SECRET = 'test-secret';

function mockReqRes(headers = {}) {
  const req = { headers, user: undefined };
  const res = {};
  const next = jest.fn();
  return { req, res, next };
}

describe('verifyToken middleware', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = JWT_SECRET;
  });

  test('rejects a missing Authorization header', () => {
    const { req, res, next } = mockReqRes({});
    verifyToken(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ code: 'UNAUTHORIZED' }));
  });

  test('rejects a malformed token', () => {
    const { req, res, next } = mockReqRes({ authorization: 'Bearer not-a-real-token' });
    verifyToken(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ code: 'UNAUTHORIZED' }));
  });

  test('accepts a valid token and attaches user context', () => {
    const token = jwt.sign({ userId: 'u1', role: 'Admin' }, JWT_SECRET, { expiresIn: '1h' });
    const { req, res, next } = mockReqRes({ authorization: `Bearer ${token}` });
    verifyToken(req, res, next);
    expect(req.user).toEqual({ userId: 'u1', role: 'Admin' });
    expect(next).toHaveBeenCalledWith();
  });

  test('rejects an expired token with a specific message (BR-T1)', () => {
    const token = jwt.sign({ userId: 'u1', role: 'Admin' }, JWT_SECRET, { expiresIn: '-1s' });
    const { req, res, next } = mockReqRes({ authorization: `Bearer ${token}` });
    verifyToken(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ code: 'UNAUTHORIZED', message: 'Token expired' }));
  });
});

describe('requireRole middleware', () => {
  test('allows a permitted role through', () => {
    const { req, res, next } = mockReqRes();
    req.user = { userId: 'u1', role: 'Admin' };
    requireRole(['Admin'])(req, res, next);
    expect(next).toHaveBeenCalledWith();
  });

  test('blocks a non-permitted role (BR-R1)', () => {
    const { req, res, next } = mockReqRes();
    req.user = { userId: 'u1', role: 'Employee' };
    requireRole(['Admin'])(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ code: 'FORBIDDEN' }));
  });
});

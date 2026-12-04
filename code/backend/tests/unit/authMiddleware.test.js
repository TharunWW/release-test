jest.mock('../../src/utils/tokenService');

const tokenService = require('../../src/utils/tokenService');
const { verifyToken } = require('../../src/middleware/authMiddleware');

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('authMiddleware.verifyToken', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns 401 when Authorization header is missing', () => {
    const req = { headers: {} };
    const res = mockRes();
    const next = jest.fn();

    verifyToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 when token is invalid/expired', () => {
    tokenService.verify.mockImplementation(() => {
      throw new Error('invalid');
    });
    const req = { headers: { authorization: 'Bearer bad-token' } };
    const res = mockRes();
    const next = jest.fn();

    verifyToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('attaches req.user and calls next on valid token', () => {
    tokenService.verify.mockReturnValue({ userId: 'u1', role: 'user' });
    const req = { headers: { authorization: 'Bearer good-token' } };
    const res = mockRes();
    const next = jest.fn();

    verifyToken(req, res, next);

    expect(req.user).toEqual({ id: 'u1', role: 'user' });
    expect(next).toHaveBeenCalled();
  });
});

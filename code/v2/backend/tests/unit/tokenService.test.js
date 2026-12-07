const jwt = require('jsonwebtoken');
const { issue, verify, TOKEN_EXPIRY } = require('../../src/utils/tokenService');

describe('tokenService', () => {
  it('issues a 1-hour token', () => {
    expect(TOKEN_EXPIRY).toBe('1h');
  });

  it('issues a token that verifies back to the same userId and role', () => {
    const token = issue('user-123', 'admin');
    const decoded = verify(token);
    expect(decoded.userId).toBe('user-123');
    expect(decoded.role).toBe('admin');
  });

  it('throws when verifying a malformed token', () => {
    expect(() => verify('not-a-real-token')).toThrow();
  });

  it('throws when verifying a token signed with a different secret', () => {
    const foreignToken = jwt.sign({ userId: 'x', role: 'user' }, 'a-different-secret', { expiresIn: '1h' });
    expect(() => verify(foreignToken)).toThrow();
  });

  it('throws when verifying an already-expired token', () => {
    const expiredToken = jwt.sign({ userId: 'user-123', role: 'user' }, process.env.JWT_SECRET, { expiresIn: '-1s' });
    expect(() => verify(expiredToken)).toThrow();
  });
});

const jwt = require('jsonwebtoken');
const { createDb } = require('../../src/config/db');
const { migrate } = require('../../src/db/migrate');
const { createUserRepository } = require('../../src/repositories/userRepository');
const { createAuthService } = require('../../src/services/authService');

const JWT_SECRET = 'test-secret';

describe('authService', () => {
  let db;
  let userRepository;
  let authService;

  beforeEach(() => {
    db = createDb(':memory:');
    migrate(db);
    userRepository = createUserRepository(db);
    authService = createAuthService(userRepository, { jwtSecret: JWT_SECRET, jwtExpiresIn: '1h' });
  });

  afterEach(() => db.close());

  test('first registered user becomes Admin (BR-U1)', () => {
    const { user, token } = authService.register({ name: 'Alice', email: 'alice@example.com', password: 'password1' });
    expect(user.role).toBe('Admin');
    const decoded = jwt.verify(token, JWT_SECRET);
    expect(decoded.role).toBe('Admin');
  });

  test('second registered user becomes Employee', () => {
    authService.register({ name: 'Alice', email: 'alice@example.com', password: 'password1' });
    const { user } = authService.register({ name: 'Bob', email: 'bob@example.com', password: 'password1' });
    expect(user.role).toBe('Employee');
  });

  test('rejects password under 8 characters (BR-U2)', () => {
    expect(() =>
      authService.register({ name: 'A', email: 'a@example.com', password: 'short' })
    ).toThrow('Password must be at least 8 characters');
  });

  test('rejects duplicate email, case-insensitively (BR-U3)', () => {
    authService.register({ name: 'Alice', email: 'Alice@example.com', password: 'password1' });
    expect(() =>
      authService.register({ name: 'Alice2', email: 'alice@EXAMPLE.com', password: 'password1' })
    ).toThrow('Email already in use');
  });

  test('login succeeds with correct credentials', () => {
    authService.register({ name: 'Alice', email: 'alice@example.com', password: 'password1' });
    const { user } = authService.login({ email: 'alice@example.com', password: 'password1' });
    expect(user.email).toBe('alice@example.com');
  });

  test('login fails with wrong password (generic message)', () => {
    authService.register({ name: 'Alice', email: 'alice@example.com', password: 'password1' });
    expect(() =>
      authService.login({ email: 'alice@example.com', password: 'wrongpass' })
    ).toThrow('Invalid email or password');
  });

  test('login fails for a deactivated user, same generic message (BR-R3)', () => {
    const { user } = authService.register({ name: 'Alice', email: 'alice@example.com', password: 'password1' });
    userRepository.update(user.id, { is_active: false });
    expect(() =>
      authService.login({ email: 'alice@example.com', password: 'password1' })
    ).toThrow('Invalid email or password');
  });
});

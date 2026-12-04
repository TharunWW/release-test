const { createDb } = require('../../src/config/db');
const { migrate } = require('../../src/db/migrate');
const { createUserRepository } = require('../../src/repositories/userRepository');
const { createUserManagementService } = require('../../src/services/userManagementService');

describe('userManagementService', () => {
  let db;
  let userRepository;
  let service;

  beforeEach(() => {
    db = createDb(':memory:');
    migrate(db);
    userRepository = createUserRepository(db);
    service = createUserManagementService(userRepository);
  });

  afterEach(() => db.close());

  test('listUsers returns all users without password_hash', () => {
    service.createUser({ name: 'A', email: 'a@example.com', password: 'password1', role: 'Employee' });
    const users = service.listUsers();
    expect(users).toHaveLength(1);
    expect(users[0].password_hash).toBeUndefined();
  });

  test('createUser rejects an invalid role (BR-U4)', () => {
    expect(() =>
      service.createUser({ name: 'A', email: 'a@example.com', password: 'password1', role: 'SuperAdmin' })
    ).toThrow('Invalid role');
  });

  test('createUser rejects duplicate email (BR-U3)', () => {
    service.createUser({ name: 'A', email: 'a@example.com', password: 'password1', role: 'Employee' });
    expect(() =>
      service.createUser({ name: 'B', email: 'a@example.com', password: 'password1', role: 'Employee' })
    ).toThrow('Email already in use');
  });

  test('updateUser changes role', () => {
    const user = service.createUser({ name: 'A', email: 'a@example.com', password: 'password1', role: 'Employee' });
    const updated = service.updateUser(user.id, { role: 'Manager' });
    expect(updated.role).toBe('Manager');
  });

  test('updateUser throws NOT_FOUND for a missing user', () => {
    expect(() => service.updateUser('missing-id', { role: 'Manager' })).toThrow('User not found');
  });

  test('deactivateUser sets is_active to false and preserves the record (BR-U5)', () => {
    const user = service.createUser({ name: 'A', email: 'a@example.com', password: 'password1', role: 'Employee' });
    const updated = service.deactivateUser(user.id);
    expect(updated.is_active).toBe(false);
    expect(service.listUsers()).toHaveLength(1);
  });
});

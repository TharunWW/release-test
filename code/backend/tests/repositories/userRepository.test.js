const { createDb } = require('../../src/config/db');
const { migrate } = require('../../src/db/migrate');
const { createUserRepository } = require('../../src/repositories/userRepository');

describe('userRepository', () => {
  let db;
  let repo;

  beforeEach(() => {
    db = createDb(':memory:');
    migrate(db);
    repo = createUserRepository(db);
  });

  afterEach(() => {
    db.close();
  });

  test('insert creates a user with defaults and returns the row', () => {
    const user = repo.insert({ name: 'Alice', email: 'alice@example.com', password_hash: 'hash', role: 'Admin' });
    expect(user.id).toBeDefined();
    expect(user.name).toBe('Alice');
    expect(user.email).toBe('alice@example.com');
    expect(user.role).toBe('Admin');
    expect(user.is_active).toBe(1);
  });

  test('findByEmail is case-insensitive (BR-U3)', () => {
    repo.insert({ name: 'Bob', email: 'Bob@Example.com', password_hash: 'hash', role: 'Employee' });
    const found = repo.findByEmail('bob@example.com');
    expect(found).not.toBeNull();
    expect(found.name).toBe('Bob');
  });

  test('countAll reflects number of inserted users', () => {
    expect(repo.countAll()).toBe(0);
    repo.insert({ name: 'A', email: 'a@example.com', password_hash: 'h', role: 'Admin' });
    expect(repo.countAll()).toBe(1);
  });

  test('findAll returns all users', () => {
    repo.insert({ name: 'A', email: 'a@example.com', password_hash: 'h', role: 'Admin' });
    repo.insert({ name: 'B', email: 'b@example.com', password_hash: 'h', role: 'Employee' });
    expect(repo.findAll()).toHaveLength(2);
  });

  test('update changes fields and bumps updated_at', async () => {
    const user = repo.insert({ name: 'A', email: 'a@example.com', password_hash: 'h', role: 'Employee' });
    await new Promise((resolve) => setTimeout(resolve, 2));
    const updated = repo.update(user.id, { role: 'Manager' });
    expect(updated.role).toBe('Manager');
    expect(updated.updated_at).not.toBe(user.updated_at);
  });

  test('deactivation sets is_active to 0 without deleting the row (BR-U5)', () => {
    const user = repo.insert({ name: 'A', email: 'a@example.com', password_hash: 'h', role: 'Employee' });
    const updated = repo.update(user.id, { is_active: false });
    expect(updated.is_active).toBe(0);
    expect(repo.findById(user.id)).not.toBeNull();
  });

  test('findById returns null for a missing user', () => {
    expect(repo.findById('nonexistent')).toBeNull();
  });
});

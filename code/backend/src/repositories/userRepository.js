const crypto = require('crypto');

/**
 * DataAccessComponent — User repository. Takes a better-sqlite3 database handle so
 * tests can inject an isolated in-memory database (see tests/repositories/userRepository.test.js).
 */
function createUserRepository(db) {
  const insertStmt = db.prepare(`
    INSERT INTO users (id, name, email, password_hash, role, is_active, created_at, updated_at)
    VALUES (@id, @name, @email, @password_hash, @role, @is_active, @created_at, @updated_at)
  `);
  const findByEmailStmt = db.prepare(`SELECT * FROM users WHERE email = ?`);
  const findByIdStmt = db.prepare(`SELECT * FROM users WHERE id = ?`);
  const findAllStmt = db.prepare(`SELECT * FROM users ORDER BY created_at ASC`);
  const countAllStmt = db.prepare(`SELECT COUNT(*) AS count FROM users`);
  const updateStmt = db.prepare(`
    UPDATE users
    SET name = @name, email = @email, password_hash = @password_hash,
        role = @role, is_active = @is_active, updated_at = @updated_at
    WHERE id = @id
  `);

  function insert({ name, email, password_hash, role, is_active = true }) {
    const now = new Date().toISOString();
    const row = {
      id: crypto.randomUUID(),
      name,
      email,
      password_hash,
      role,
      is_active: is_active ? 1 : 0,
      created_at: now,
      updated_at: now,
    };
    insertStmt.run(row);
    return findByIdStmt.get(row.id);
  }

  function findByEmail(email) {
    return findByEmailStmt.get(email) || null;
  }

  function findById(id) {
    return findByIdStmt.get(id) || null;
  }

  function findAll() {
    return findAllStmt.all();
  }

  function countAll() {
    return countAllStmt.get().count;
  }

  function update(id, changes) {
    const existing = findByIdStmt.get(id);
    if (!existing) return null;

    const merged = {
      ...existing,
      ...changes,
      is_active:
        changes.is_active !== undefined ? (changes.is_active ? 1 : 0) : existing.is_active,
      updated_at: new Date().toISOString(),
    };

    updateStmt.run({
      id,
      name: merged.name,
      email: merged.email,
      password_hash: merged.password_hash,
      role: merged.role,
      is_active: merged.is_active,
      updated_at: merged.updated_at,
    });

    return findByIdStmt.get(id);
  }

  return { insert, findByEmail, findById, findAll, countAll, update };
}

module.exports = { createUserRepository };

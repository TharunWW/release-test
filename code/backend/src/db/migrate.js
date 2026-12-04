/**
 * Creates the application's tables if they don't already exist.
 * Safe to call on every server startup (idempotent via IF NOT EXISTS).
 *
 * Schema matches design/backend-api/functional-design/domain-entities.md:
 * - users.email uses COLLATE NOCASE so uniqueness and lookups are case-insensitive
 *   at the database level (BR-U3), without extra application-side normalization.
 */
function migrate(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('Admin', 'Manager', 'Employee')),
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS leave_requests (
      id TEXT PRIMARY KEY,
      employee_id TEXT NOT NULL REFERENCES users(id),
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('Pending', 'Approved', 'Rejected')) DEFAULT 'Pending',
      manager_comment TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  db.exec(`CREATE INDEX IF NOT EXISTS idx_leave_requests_employee_id ON leave_requests(employee_id);`);
}

module.exports = { migrate };

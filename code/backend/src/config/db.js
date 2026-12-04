const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

/**
 * Creates a new SQLite database connection.
 * Pass ':memory:' (or omit dbPath) to get an isolated in-memory database — used by tests.
 */
function createDb(dbPath) {
  const isMemory = !dbPath || dbPath === ':memory:';

  if (!isMemory) {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new Database(dbPath || ':memory:');
  db.pragma('foreign_keys = ON');

  if (!isMemory) {
    // WAL mode improves concurrent read/write behavior for a real file-backed database.
    db.pragma('journal_mode = WAL');
  }

  return db;
}

let singleton = null;

/**
 * Returns the process-wide database singleton, created from the DB_PATH env var
 * on first access. Used by the real running server (src/server.js) — tests should
 * use createDb(':memory:') directly instead.
 */
function getDb() {
  if (!singleton) {
    const dbPath = process.env.DB_PATH || './data/leave_management.sqlite';
    singleton = createDb(dbPath);
  }
  return singleton;
}

module.exports = { createDb, getDb };

const crypto = require('crypto');

/**
 * DataAccessComponent — LeaveRequest repository. Takes a better-sqlite3 database handle
 * so tests can inject an isolated in-memory database.
 */
function createLeaveRequestRepository(db) {
  const insertStmt = db.prepare(`
    INSERT INTO leave_requests
      (id, employee_id, start_date, end_date, reason, status, manager_comment, created_at, updated_at)
    VALUES
      (@id, @employee_id, @start_date, @end_date, @reason, @status, @manager_comment, @created_at, @updated_at)
  `);
  const findByIdStmt = db.prepare(`SELECT * FROM leave_requests WHERE id = ?`);
  const findByEmployeeIdStmt = db.prepare(
    `SELECT * FROM leave_requests WHERE employee_id = ? ORDER BY created_at DESC`
  );
  const findAllStmt = db.prepare(`SELECT * FROM leave_requests ORDER BY created_at DESC`);
  const updateStmt = db.prepare(`
    UPDATE leave_requests
    SET start_date = @start_date, end_date = @end_date, reason = @reason,
        status = @status, manager_comment = @manager_comment, updated_at = @updated_at
    WHERE id = @id
  `);

  function insert({ employee_id, start_date, end_date, reason, status = 'Pending', manager_comment = null }) {
    const now = new Date().toISOString();
    const row = {
      id: crypto.randomUUID(),
      employee_id,
      start_date,
      end_date,
      reason,
      status,
      manager_comment,
      created_at: now,
      updated_at: now,
    };
    insertStmt.run(row);
    return findByIdStmt.get(row.id);
  }

  function findByEmployeeId(employeeId) {
    return findByEmployeeIdStmt.all(employeeId);
  }

  function findAll() {
    return findAllStmt.all();
  }

  function findById(id) {
    return findByIdStmt.get(id) || null;
  }

  function update(id, changes) {
    const existing = findByIdStmt.get(id);
    if (!existing) return null;

    const merged = { ...existing, ...changes, updated_at: new Date().toISOString() };

    updateStmt.run({
      id,
      start_date: merged.start_date,
      end_date: merged.end_date,
      reason: merged.reason,
      status: merged.status,
      manager_comment: merged.manager_comment,
      updated_at: merged.updated_at,
    });

    return findByIdStmt.get(id);
  }

  return { insert, findByEmployeeId, findAll, findById, update };
}

module.exports = { createLeaveRequestRepository };

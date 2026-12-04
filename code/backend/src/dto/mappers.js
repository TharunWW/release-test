/**
 * Maps a raw `users` row to the API-facing UserDTO shape — critically, this strips
 * password_hash, which must never be returned in any API response.
 */
function toUserDTO(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    is_active: !!row.is_active,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

/**
 * Maps a raw `leave_requests` row to the API-facing LeaveRequestDTO shape.
 */
function toLeaveRequestDTO(row) {
  if (!row) return null;
  return {
    id: row.id,
    employee_id: row.employee_id,
    start_date: row.start_date,
    end_date: row.end_date,
    reason: row.reason,
    status: row.status,
    manager_comment: row.manager_comment === undefined ? null : row.manager_comment,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

module.exports = { toUserDTO, toLeaveRequestDTO };

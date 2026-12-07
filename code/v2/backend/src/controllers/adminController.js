const userDataAccess = require('../dataAccess/userDataAccess');
const taskDataAccess = require('../dataAccess/taskDataAccess');
const feedbackDataAccess = require('../dataAccess/feedbackDataAccess');

const VALID_ROLES = ['user', 'admin'];

function toSafeUser(user) {
  return { id: user.id, email: user.email, role: user.role };
}

/**
 * GET /api/admin/users (US-07).
 */
async function listUsers(req, res, next) {
  try {
    const users = await userDataAccess.findAll();
    return res.status(200).json({ users: users.map(toSafeUser) });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/admin/tasks (US-08). Each task includes the caller's own `myRating`.
 */
async function listAllTasks(req, res, next) {
  try {
    const callerId = req.user && req.user.id;
    const tasks = await taskDataAccess.findAllWithOwner(callerId);
    return res.status(200).json({ tasks });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/admin/feedback (US-13). Read-only, newest first.
 */
async function listAllFeedback(req, res, next) {
  try {
    const feedback = await feedbackDataAccess.findAllWithDetails();
    return res.status(200).json({ feedback });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/admin/users/:id/role (US-09, BR-12, BR-14).
 */
async function changeUserRole(req, res, next) {
  try {
    const { role } = req.body || {};
    if (!VALID_ROLES.includes(role)) {
      const err = new Error(`Role must be one of: ${VALID_ROLES.join(', ')}`);
      err.status = 400;
      throw err;
    }

    const target = await userDataAccess.findById(req.params.id);
    if (!target) {
      const err = new Error('User not found');
      err.status = 404;
      throw err;
    }

    if (target.role === 'admin' && role === 'user') {
      const adminCount = await userDataAccess.countAdmins();
      if (adminCount <= 1) {
        // BR-12: applies even when the admin is demoting themselves.
        const err = new Error('Cannot remove the last remaining Admin');
        err.status = 400;
        throw err;
      }
    }

    const updated = await userDataAccess.updateRole(req.params.id, role);
    return res.status(200).json({ user: toSafeUser(updated) });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/admin/users/:id (US-10, BR-12, BR-13).
 */
async function deleteUser(req, res, next) {
  try {
    const target = await userDataAccess.findById(req.params.id);
    if (!target) {
      const err = new Error('User not found');
      err.status = 404;
      throw err;
    }

    if (target.role === 'admin') {
      const adminCount = await userDataAccess.countAdmins();
      if (adminCount <= 1) {
        const err = new Error('Cannot delete the last remaining Admin');
        err.status = 400;
        throw err;
      }
    }

    // Cascades owned tasks (BR-13) and related feedback (written and received) at DB level.
    await userDataAccess.deleteById(req.params.id);
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}

module.exports = { listUsers, listAllTasks, listAllFeedback, changeUserRole, deleteUser };

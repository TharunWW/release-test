const taskDataAccess = require('../dataAccess/taskDataAccess');

const TITLE_MAX_LENGTH = 100;
const DESCRIPTION_MAX_LENGTH = 1000;

function validateTitle(title, { required }) {
  if (title === undefined && !required) return undefined;
  if (typeof title !== 'string' || !title.trim()) {
    const err = new Error('Title is required and must be a non-empty string');
    err.status = 400;
    throw err;
  }
  if (title.trim().length > TITLE_MAX_LENGTH) {
    const err = new Error(`Title must be ${TITLE_MAX_LENGTH} characters or fewer`);
    err.status = 400;
    throw err;
  }
  return title.trim();
}

function validateDescription(description) {
  if (description === undefined || description === null) return undefined;
  if (typeof description !== 'string') {
    const err = new Error('Description must be a string');
    err.status = 400;
    throw err;
  }
  if (description.length > DESCRIPTION_MAX_LENGTH) {
    const err = new Error(`Description must be ${DESCRIPTION_MAX_LENGTH} characters or fewer`);
    err.status = 400;
    throw err;
  }
  return description;
}

async function loadOwnedTaskOr404And403(id, userId) {
  const task = await taskDataAccess.findById(id);
  if (!task) {
    const err = new Error('Task not found');
    err.status = 404;
    throw err;
  }
  if (task.ownerId !== userId) {
    // BR-08: strict ownership — even an Admin cannot edit/delete another user's task here.
    const err = new Error('You do not have access to this task');
    err.status = 403;
    throw err;
  }
  return task;
}

/**
 * POST /api/tasks (US-03, BR-09).
 */
async function createTask(req, res, next) {
  try {
    const title = validateTitle(req.body && req.body.title, { required: true });
    const description = validateDescription(req.body && req.body.description);

    const task = await taskDataAccess.create({ title, description, ownerId: req.user.id });
    return res.status(201).json({ task });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/tasks (US-04). Each task includes the caller's own `myRating` (US-12).
 */
async function listTasks(req, res, next) {
  try {
    const tasks = await taskDataAccess.findAllByOwner(req.user.id, req.user.id);
    return res.status(200).json({ tasks });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/tasks/:id (US-05, BR-08, BR-09).
 */
async function updateTask(req, res, next) {
  try {
    await loadOwnedTaskOr404And403(req.params.id, req.user.id);

    const fields = {};
    if (req.body && req.body.title !== undefined) {
      fields.title = validateTitle(req.body.title, { required: true });
    }
    if (req.body && req.body.description !== undefined) {
      fields.description = validateDescription(req.body.description);
    }

    const task = await taskDataAccess.update(req.params.id, fields);
    return res.status(200).json({ task });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/tasks/:id (US-06, BR-08). Related feedback is removed by DB cascade.
 */
async function deleteTask(req, res, next) {
  try {
    await loadOwnedTaskOr404And403(req.params.id, req.user.id);
    await taskDataAccess.deleteById(req.params.id);
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}

module.exports = { createTask, listTasks, updateTask, deleteTask };

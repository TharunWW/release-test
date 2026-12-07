const taskDataAccess = require('../dataAccess/taskDataAccess');
const feedbackDataAccess = require('../dataAccess/feedbackDataAccess');

const MIN_RATING = 1;
const MAX_RATING = 5;

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function validateRating(rating) {
  if (!Number.isInteger(rating) || rating < MIN_RATING || rating > MAX_RATING) {
    throw httpError(400, `Rating must be a whole number from ${MIN_RATING} to ${MAX_RATING}`);
  }
  return rating;
}

// BR-16: owner or admin may rate/read feedback on a task; 404 if the task is missing.
async function loadTaskForFeedbackOr404And403(taskId, user) {
  const task = await taskDataAccess.findById(taskId);
  if (!task) throw httpError(404, 'Task not found');
  if (task.ownerId !== user.id && user.role !== 'admin') {
    throw httpError(403, 'You do not have access to this task');
  }
  return task;
}

/**
 * PUT /api/tasks/:taskId/feedback (US-11, BR-16, BR-17).
 * Creates or updates the caller's single rating for the task.
 */
async function submitFeedback(req, res, next) {
  try {
    const rating = validateRating(req.body && req.body.rating);
    await loadTaskForFeedbackOr404And403(req.params.taskId, req.user);

    const feedback = await feedbackDataAccess.upsert({
      taskId: req.params.taskId,
      userId: req.user.id,
      rating,
    });
    return res.status(200).json({ feedback });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/tasks/:taskId/feedback (US-12).
 * Returns the caller's own feedback on the task, or null.
 */
async function getMyFeedback(req, res, next) {
  try {
    await loadTaskForFeedbackOr404And403(req.params.taskId, req.user);
    const feedback = await feedbackDataAccess.findByTaskAndUser(req.params.taskId, req.user.id);
    return res.status(200).json({ feedback: feedback || null });
  } catch (err) {
    return next(err);
  }
}

module.exports = { submitFeedback, getMyFeedback };

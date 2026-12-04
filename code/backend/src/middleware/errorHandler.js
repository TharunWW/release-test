/**
 * Express error-handling middleware. Normalizes every thrown/forwarded error into the
 * shared { error: { message } } response shape (business-logic-model.md §7).
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = status === 500 ? 'Internal server error' : err.message;
  if (status === 500) {
    // eslint-disable-next-line no-console
    console.error(err);
  }
  res.status(status).json({ error: { message } });
}

module.exports = errorHandler;

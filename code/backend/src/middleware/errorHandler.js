const { AppError } = require('../errors/AppError');

/**
 * Shared Express error-handling middleware (mounted last). Converts a thrown AppError
 * into the agreed JSON error envelope; any other (unexpected) error is mapped to a
 * generic 500 INTERNAL_ERROR so internals are never leaked to the client.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message } });
  }

  // eslint-disable-next-line no-console
  console.error('Unhandled error:', err);
  return res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' },
  });
}

module.exports = { errorHandler };

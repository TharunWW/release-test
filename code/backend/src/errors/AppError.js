/**
 * Typed application error. Thrown by services/middleware and converted into the
 * standard { error: { code, message } } envelope by middleware/errorHandler.js.
 */
class AppError extends Error {
  constructor(code, status, message) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
  }
}

module.exports = { AppError };

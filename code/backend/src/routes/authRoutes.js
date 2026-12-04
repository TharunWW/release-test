const express = require('express');
const { verifyTokenWith } = require('../middleware/auth');

/**
 * jwtSecret is the app-instance's own configured secret (see app.js), so each app
 * (including per-test apps built with a different secret) verifies correctly.
 */
function createAuthRoutes(authService, jwtSecret) {
  const router = express.Router();

  router.post('/register', (req, res, next) => {
    try {
      const { name, email, password } = req.body || {};
      const result = authService.register({ name, email, password });
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  router.post('/login', (req, res, next) => {
    try {
      const { email, password } = req.body || {};
      const result = authService.login({ email, password });
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  });

  router.get('/me', verifyTokenWith(jwtSecret), (req, res, next) => {
    try {
      const user = authService.getCurrentUser(req.user.userId);
      res.status(200).json(user);
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = { createAuthRoutes };

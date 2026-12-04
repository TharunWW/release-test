const express = require('express');
const { verifyToken, requireRole } = require('../middleware/auth');

/**
 * All routes here require Admin role (BR-R1) — enforced once via router.use below.
 */
function createUserRoutes(userManagementService) {
  const router = express.Router();
  router.use(verifyToken, requireRole(['Admin']));

  router.get('/', (req, res, next) => {
    try {
      res.status(200).json(userManagementService.listUsers());
    } catch (err) {
      next(err);
    }
  });

  router.post('/', (req, res, next) => {
    try {
      const { name, email, password, role } = req.body || {};
      const user = userManagementService.createUser({ name, email, password, role });
      res.status(201).json(user);
    } catch (err) {
      next(err);
    }
  });

  router.put('/:id', (req, res, next) => {
    try {
      const { name, email, role } = req.body || {};
      const user = userManagementService.updateUser(req.params.id, { name, email, role });
      res.status(200).json(user);
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id/deactivate', (req, res, next) => {
    try {
      const user = userManagementService.deactivateUser(req.params.id);
      res.status(200).json(user);
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = { createUserRoutes };

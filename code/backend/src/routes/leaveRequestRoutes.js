const express = require('express');
const { verifyTokenWith, requireRole } = require('../middleware/auth');

/**
 * jwtSecret is the app-instance's own configured secret (see app.js), so each app
 * (including per-test apps built with a different secret) verifies correctly.
 */
function createLeaveRequestRoutes(leaveRequestService, jwtSecret) {
  const router = express.Router();
  router.use(verifyTokenWith(jwtSecret));

  // Any authenticated role may submit their own request (BR-R2: employeeId always
  // comes from the verified JWT, never from the request body).
  router.post('/', (req, res, next) => {
    try {
      const { startDate, endDate, reason } = req.body || {};
      const request = leaveRequestService.createLeaveRequest({
        employeeId: req.user.userId,
        startDate,
        endDate,
        reason,
      });
      res.status(201).json(request);
    } catch (err) {
      next(err);
    }
  });

  // Process 6: Employee sees only their own requests; Manager/Admin see all.
  router.get('/', (req, res, next) => {
    try {
      const isReviewer = req.user.role === 'Manager' || req.user.role === 'Admin';
      const requests = isReviewer
        ? leaveRequestService.listAllLeaveRequests()
        : leaveRequestService.listMyLeaveRequests(req.user.userId);
      res.status(200).json(requests);
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id/approve', requireRole(['Manager', 'Admin']), (req, res, next) => {
    try {
      const { managerComment } = req.body || {};
      const request = leaveRequestService.approveLeaveRequest(req.params.id, managerComment);
      res.status(200).json(request);
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id/reject', requireRole(['Manager', 'Admin']), (req, res, next) => {
    try {
      const { managerComment } = req.body || {};
      const request = leaveRequestService.rejectLeaveRequest(req.params.id, managerComment);
      res.status(200).json(request);
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = { createLeaveRequestRoutes };

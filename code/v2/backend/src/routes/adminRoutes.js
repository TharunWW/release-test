const express = require('express');
const adminController = require('../controllers/adminController');
const { verifyToken } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(verifyToken, requireAdmin);

router.get('/users', adminController.listUsers);
router.get('/tasks', adminController.listAllTasks);
router.get('/feedback', adminController.listAllFeedback);
router.patch('/users/:id/role', adminController.changeUserRole);
router.delete('/users/:id', adminController.deleteUser);

module.exports = router;

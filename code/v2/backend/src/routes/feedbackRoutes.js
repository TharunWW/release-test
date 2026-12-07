const express = require('express');
const feedbackController = require('../controllers/feedbackController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.put('/:taskId/feedback', verifyToken, feedbackController.submitFeedback);
router.get('/:taskId/feedback', verifyToken, feedbackController.getMyFeedback);

module.exports = router;

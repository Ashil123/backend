const express = require('express');
const router = express.Router();
const feedbackController = require('../controller/feedbackController');
const { authMiddleware } = require('../middleware/authMiddleware');

// Employee endpoints
router.get('/employees', authMiddleware, feedbackController.getEmployees);
router.get('/employees/:employeeId', authMiddleware, feedbackController.getEmployee);

// Feedback endpoints
router.post('/create-employee', feedbackController.createEmployee);
router.post('/submit-feedback', authMiddleware, feedbackController.submitFeedback);
router.get('/my-feedbacks', authMiddleware, feedbackController.getFeedbackGiven);
router.get('/feedback-received/:employeeId', authMiddleware, feedbackController.getFeedbackReceived);
router.get('/average-rating/:employeeId', authMiddleware, feedbackController.getAverageRating);
router.delete('/:feedbackId', authMiddleware, feedbackController.deleteFeedback);

module.exports = router;
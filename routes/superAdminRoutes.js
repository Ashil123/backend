const express = require('express');
const router = express.Router();
const superAdminController = require('../controller/superAdminController');
const { authMiddleware, isSuperAdmin } = require('../middleware/authMiddleware');

router.get('/employees', authMiddleware, isSuperAdmin, superAdminController.getAllEmployeesWithRatings);
router.get('/stats', authMiddleware, isSuperAdmin, superAdminController.getSystemStats);

module.exports = router;
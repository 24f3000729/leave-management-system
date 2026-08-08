const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/manager', restrictTo('manager'), dashboardController.getManagerDashboard);
router.get('/employee', restrictTo('employee'), dashboardController.getEmployeeDashboard);

module.exports = router;

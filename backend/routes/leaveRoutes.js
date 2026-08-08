const express = require('express');
const leaveController = require('../controllers/leaveController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const { applyLeaveValidator, updateLeaveStatusValidator } = require('../validators/leaveValidator');

const router = express.Router();

router.use(protect);

router.post('/leave', restrictTo('employee'), applyLeaveValidator, leaveController.applyLeave);
router.get('/leave', leaveController.getLeaves);
// history must be registered before /leave/:id so "history" is not treated as an id
router.get('/leave/history/:employeeId', leaveController.getLeaveHistory);
router.get('/leave/:id', leaveController.getLeaveById);
router.put('/leave/:id/status', restrictTo('manager'), updateLeaveStatusValidator, leaveController.updateLeaveStatus);

module.exports = router;

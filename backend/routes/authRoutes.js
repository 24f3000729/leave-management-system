const express = require('express');
const authController = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');
const { loginValidator, changePasswordValidator } = require('../validators/authValidator');

const router = express.Router();

router.post('/login', loginValidator, authController.login);
router.post('/logout', authController.logout);
router.get('/me', protect, authController.getMe);
router.put('/change-password', protect, changePasswordValidator, authController.changePassword);

module.exports = router;

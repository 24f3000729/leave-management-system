const express = require('express');
const employeeController = require('../controllers/employeeController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const { createEmployeeValidator, updateEmployeeValidator } = require('../validators/employeeValidator');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, `profile-${req.params.id || req.user._id}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: function (req, file, cb) {
    const filetypes = /jpeg|jpg|png|webp/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Images only (jpeg, jpg, png, webp)!'));
  },
  limits: { fileSize: 1024 * 1024 * 5 }
});

const router = express.Router();

router.use(protect);

router.post('/employee', restrictTo('manager'), createEmployeeValidator, employeeController.addEmployee);
router.get('/employees', restrictTo('manager'), employeeController.getEmployees);
router.get('/employee/:id', employeeController.getEmployeeById);
router.put('/employee/:id', upload.single('profileImage'), updateEmployeeValidator, employeeController.updateEmployee);
router.delete('/employee/:id', restrictTo('manager'), employeeController.deleteEmployee);

module.exports = router;

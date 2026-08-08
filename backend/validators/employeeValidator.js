const { body } = require('express-validator');
const validate = require('./validate');

exports.createEmployeeValidator = [
  body('name')
    .notEmpty()
    .withMessage('Employee name is required')
    .trim(),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('department')
    .optional()
    .trim(),
  body('designation')
    .optional()
    .trim(),
  validate,
];

exports.updateEmployeeValidator = [
  body('name')
    .optional()
    .notEmpty()
    .withMessage('Employee name cannot be empty')
    .trim(),
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('department')
    .optional()
    .trim(),
  body('designation')
    .optional()
    .trim(),
  validate,
];

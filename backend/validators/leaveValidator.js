const { body } = require('express-validator');
const validate = require('./validate');

exports.applyLeaveValidator = [
  body('startDate')
    .isISO8601()
    .withMessage('Start date must be a valid date'),
  body('endDate')
    .isISO8601()
    .withMessage('End date must be a valid date')
    .custom((value, { req }) => {
      if (new Date(value) < new Date(req.body.startDate)) {
        throw new Error('End date must be on or after start date');
      }
      return true;
    }),
  body('leaveType')
    .notEmpty()
    .withMessage('Leave type is required')
    .trim(),
  body('subject')
    .notEmpty()
    .withMessage('Leave subject is required')
    .trim(),
  body('message')
    .notEmpty()
    .withMessage('Leave message/description is required')
    .trim(),
  validate,
];

exports.updateLeaveStatusValidator = [
  body('status')
    .isIn(['Pending', 'Approved', 'Rejected', 'Hold'])
    .withMessage('Status must be either Pending, Approved, Rejected, or Hold'),
  body('managerRemark')
    .optional()
    .trim(),
  validate,
];

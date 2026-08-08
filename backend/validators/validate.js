const { validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }
  const extractedErrors = errors.array().map(err => ({
    field: err.path,
    message: err.msg,
  }));

  return res.status(400).json({
    status: 'fail',
    errors: extractedErrors,
    message: errors.array().map(e => e.msg).join('. '),
  });
};

module.exports = validate;

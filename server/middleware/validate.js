const { validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const fields = {};
    errors.array().forEach((err) => {
      fields[err.path] = err.msg;
    });

    console.log('Validation failed:', JSON.stringify(fields, null, 2));
    console.log('Request body:', JSON.stringify(req.body, null, 2));

    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        fields,
      },
    });
  }
  next();
};

module.exports = validate;

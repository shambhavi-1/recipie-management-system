const mongoSanitize = require('express-mongo-sanitize');

const sanitize = mongoSanitize({
  replaceWith: '_',
  onSanitize: ({ req, key }) => {
    console.warn(`[SANITIZE] Request ${key} was sanitized`);
  },
});

module.exports = sanitize;

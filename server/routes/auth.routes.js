const router = require('express').Router();
const { register, login, logout, getMe, refresh } = require('../controllers/auth.controller');
const { protect, optionalAuth } = require('../middleware/auth.middleware');
const { authLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');
const { registerValidator, loginValidator } = require('../validators/auth.validator');

router.post('/register', authLimiter, registerValidator, validate, register);
router.post('/login', authLimiter, loginValidator, validate, login);
router.post('/logout', logout);
router.get('/me', optionalAuth, getMe);
router.post('/refresh', protect, refresh);

module.exports = router;

const router = require('express').Router();
const { getUserAnalytics, getAdminAnalytics } = require('../controllers/analytics.controller');
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

router.get('/me', protect, getUserAnalytics);
router.get('/admin', protect, requireRole('admin'), getAdminAnalytics);

module.exports = router;

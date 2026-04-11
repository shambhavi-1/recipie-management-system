const router = require('express').Router();
const {
  getAdminRecipes, updateRecipeStatus,
  getAdminUsers, updateUserRole, updateUserStatus,
  getAdminComments,
} = require('../controllers/admin.controller');
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

// All routes require admin
router.use(protect, requireRole('admin'));

router.get('/recipes', getAdminRecipes);
router.patch('/recipes/:id/status', updateRecipeStatus);

router.get('/users', getAdminUsers);
router.patch('/users/:id/role', updateUserRole);
router.patch('/users/:id/status', updateUserStatus);

router.get('/comments', getAdminComments);

module.exports = router;

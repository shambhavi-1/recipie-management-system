const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const auditLogger = require('../middleware/auditLogger');
const {
  getAdminRecipes, updateRecipeStatus, bulkUpdateRecipeStatus,
  hardDeleteRecipe, bulkHardDeleteRecipes,
  getAdminUsers, updateUserRole, updateUserStatus,
  getAdminComments, deleteComment, flagComment,
  getAdminRatings, deleteAdminRating,
  getAuditLogs, exportAuditLogs,
  getRecipeVersions,
  getAdminStats,
  getTopFollowedUsers,
} = require('../controllers/admin.controller');

router.use(protect, requireRole('admin'), auditLogger);

router.get('/stats',                            getAdminStats);
router.get('/followers',                        getTopFollowedUsers);


// Recipe moderation
router.get('/recipes',                         getAdminRecipes);
router.patch('/recipes/:id/status',            updateRecipeStatus);
router.delete('/recipes/:id',                  hardDeleteRecipe);
router.post('/recipes/bulk-status',            bulkUpdateRecipeStatus);
router.post('/recipes/bulk-delete',            bulkHardDeleteRecipes);
router.get('/recipes/:recipeId/versions',      getRecipeVersions);

// User management
router.get('/users',                           getAdminUsers);
router.patch('/users/:id/role',                updateUserRole);
router.patch('/users/:id/status',              updateUserStatus);

// Comment moderation
router.get('/comments',                        getAdminComments);
router.delete('/comments/:id',                 deleteComment);
router.patch('/comments/:id/flag',             flagComment);

// Rating moderation
router.get('/ratings',                         getAdminRatings);
router.delete('/ratings/:id',                  deleteAdminRating);

// Audit log
router.get('/audit-logs',                      getAuditLogs);
router.get('/audit-logs/export',               exportAuditLogs);



module.exports = router;

const router = require('express').Router();
const { exportRecipePDF, exportMyRecipesCSV, exportBookmarksPDF } = require('../controllers/export.controller');
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

router.get('/recipe/:id', protect, exportRecipePDF);
router.get('/my-recipes', protect, exportMyRecipesCSV);
router.get('/bookmarks', protect, exportBookmarksPDF);

module.exports = router;

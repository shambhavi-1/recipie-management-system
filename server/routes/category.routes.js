const router = require('express').Router();
const { getCategories, createCategory, updateCategory, deleteCategory, reorderCategories } = require('../controllers/category.controller');
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

router.get('/', getCategories);
router.post('/', protect, requireRole('admin'), createCategory);
router.put('/:id', protect, requireRole('admin'), updateCategory);
router.delete('/:id', protect, requireRole('admin'), deleteCategory);
router.patch('/reorder', protect, requireRole('admin'), reorderCategories);

module.exports = router;

const router = require('express').Router();
const { getRecipes, getRecipeBySlug, createRecipe, updateRecipe, deleteRecipe, getMyRecipes, getTrending } = require('../controllers/recipe.controller');
const { protect, optionalAuth } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const validate = require('../middleware/validate');
const { recipeValidator } = require('../validators/recipe.validator');

// Public
router.get('/', getRecipes);
router.get('/trending', getTrending);
router.get('/my', protect, getMyRecipes);
router.get('/:slug', optionalAuth, getRecipeBySlug);

// Authenticated
router.post('/', protect, requireRole('user', 'admin'), recipeValidator, validate, createRecipe);
router.put('/:id', protect, updateRecipe);
router.delete('/:id', protect, deleteRecipe);

module.exports = router;

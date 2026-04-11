const router = require('express').Router();
const { rateRecipe, deleteRating, getMyRating } = require('../controllers/rating.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/:recipeId', protect, rateRecipe);
router.delete('/:recipeId', protect, deleteRating);
router.get('/:recipeId/mine', protect, getMyRating);

module.exports = router;

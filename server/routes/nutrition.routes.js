const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { optionalAuth } = require('../middleware/auth.middleware');
const { getNutrition, setNutrition, deleteNutrition } = require('../controllers/nutrition.controller');

router.get('/recipe/:recipeId',    optionalAuth, getNutrition);
router.put('/recipe/:recipeId',    protect, setNutrition);
router.delete('/recipe/:recipeId', protect, deleteNutrition);

module.exports = router;

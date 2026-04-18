const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { requireTier } = require('../middleware/tier.middleware');
const { getMealPlan, updateMealPlan, getGroceryList } = require('../controllers/mealplan.controller');

// All meal plan routes require PRO or CHEF tier (PRD §1)
router.use(protect, requireTier('pro', 'chef'));

router.get('/:weekStart',              getMealPlan);
router.put('/',                        updateMealPlan);
router.get('/:weekStart/grocery-list', getGroceryList);

module.exports = router;

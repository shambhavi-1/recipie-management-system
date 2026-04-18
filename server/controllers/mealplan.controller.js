const MealPlan = require('../models/MealPlan.model');
const Recipe = require('../models/Recipe.model');
const { success } = require('../utils/apiResponse');

/**
 * GET /meal-plans/:weekStart
 * weekStart should be ISO date for Monday of the week.
 */
const getMealPlan = async (req, res, next) => {
  try {
    const { weekStart } = req.params;
    const plan = await MealPlan.findOne({
      user: req.user._id,
      weekStart: new Date(weekStart),
    }).populate({
      path: 'slots.recipe',
      select: 'title slug image category difficulty prepTime cookTime',
    });

    return success(res, { data: { plan: plan || null } });
  } catch (err) { next(err); }
};

/**
 * PUT /meal-plans
 * Body: { weekStart, slots: [{ day, meal, recipeId }] }
 */
const updateMealPlan = async (req, res, next) => {
  try {
    const { weekStart, slots } = req.body;

    const plan = await MealPlan.findOneAndUpdate(
      { user: req.user._id, weekStart: new Date(weekStart) },
      {
        user: req.user._id,
        weekStart: new Date(weekStart),
        slots: slots.map((s) => ({
          day:    s.day,
          meal:   s.meal,
          recipe: s.recipeId || null,
        })),
      },
      { upsert: true, new: true, runValidators: true }
    ).populate({
      path: 'slots.recipe',
      select: 'title slug image category difficulty',
    });

    return success(res, { data: { plan }, message: 'Meal plan updated' });
  } catch (err) { next(err); }
};

/**
 * GET /meal-plans/:weekStart/grocery-list
 * Combines all unique ingredients from the week's recipes.
 */
const getGroceryList = async (req, res, next) => {
  try {
    const { weekStart } = req.params;
    const plan = await MealPlan.findOne({
      user: req.user._id,
      weekStart: new Date(weekStart),
    }).populate('slots.recipe');

    if (!plan) return success(res, { data: { ingredients: [] } });

    // Extract unique ingredients
    const ingredientMap = {};

    plan.slots.forEach((slot) => {
      if (slot.recipe && slot.recipe.ingredients) {
        slot.recipe.ingredients.forEach((ing) => {
          const key = `${ing.name}|${ing.unit}`.toLowerCase();
          if (!ingredientMap[key]) {
            ingredientMap[key] = {
              name: ing.name,
              unit: ing.unit,
              items: [],
            };
          }
          ingredientMap[key].items.push(ing.quantity);
        });
      }
    });

    const combinedList = Object.values(ingredientMap).map((group) => ({
      name: group.name,
      unit: group.unit,
      rawQuantities: group.items, // Client can decide how to sum these strings
      formatted: `${group.items.join(' + ')} ${group.unit} ${group.name}`,
    }));

    return success(res, { data: { groceryList: combinedList } });
  } catch (err) { next(err); }
};

module.exports = { getMealPlan, updateMealPlan, getGroceryList };

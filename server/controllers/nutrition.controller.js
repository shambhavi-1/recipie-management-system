const Nutrition = require('../models/Nutrition.model');
const Recipe = require('../models/Recipe.model');
const { success } = require('../utils/apiResponse');

/** GET /nutrition/recipe/:recipeId */
const getNutrition = async (req, res, next) => {
  try {
    const nutrition = await Nutrition.findOne({ recipe: req.params.recipeId });
    if (!nutrition) return res.status(404).json({ success: false, error: { message: 'Nutrition data not found' } });
    return success(res, { data: { nutrition } });
  } catch (err) { next(err); }
};

/**
 * PUT /nutrition/recipe/:recipeId
 * Author or admin can set/override nutrition data.
 */
const setNutrition = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.recipeId);
    if (!recipe) return res.status(404).json({ success: false, error: { message: 'Recipe not found' } });

    const isAuthor = recipe.author.toString() === req.user._id.toString();
    const isAdmin  = req.user.role === 'admin';
    if (!isAuthor && !isAdmin) {
      return res.status(403).json({ success: false, error: { message: 'Not authorized' } });
    }

    const { calories, fat, saturatedFat, carbs, fibre, sugars, protein, sodium } = req.body;

    const nutrition = await Nutrition.findOneAndUpdate(
      { recipe: req.params.recipeId },
      {
        recipe: req.params.recipeId,
        perServing: { calories, fat, saturatedFat, carbs, fibre, sugars, protein, sodium },
        isOverridden: true,
        source: 'manual',
        updatedAt: new Date(),
      },
      { upsert: true, new: true, runValidators: true }
    );

    // Link nutrition to recipe if not already
    if (!recipe.nutritionId) {
      await Recipe.findByIdAndUpdate(req.params.recipeId, { nutritionId: nutrition._id });
    }

    return success(res, { data: { nutrition }, message: 'Nutrition data saved' });
  } catch (err) { next(err); }
};

/** DELETE /nutrition/recipe/:recipeId */
const deleteNutrition = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.recipeId);
    if (!recipe) return res.status(404).json({ success: false, error: { message: 'Recipe not found' } });

    const isAuthor = recipe.author.toString() === req.user._id.toString();
    const isAdmin  = req.user.role === 'admin';
    if (!isAuthor && !isAdmin) {
      return res.status(403).json({ success: false, error: { message: 'Not authorized' } });
    }

    await Nutrition.findOneAndDelete({ recipe: req.params.recipeId });
    await Recipe.findByIdAndUpdate(req.params.recipeId, { $unset: { nutritionId: '' } });

    return success(res, { message: 'Nutrition data deleted' });
  } catch (err) { next(err); }
};

module.exports = { getNutrition, setNutrition, deleteNutrition };

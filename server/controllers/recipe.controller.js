const RecipeService = require('../services/recipe.service');
const { success, created, paginated } = require('../utils/apiResponse');

const getRecipes = async (req, res, next) => {
  try {
    const result = await RecipeService.getRecipes(req.query);
    return paginated(res, { ...result, data: result.recipes });
  } catch (err) { next(err); }
};

const getRecipeBySlug = async (req, res, next) => {
  try {
    const recipe = await RecipeService.getRecipeBySlug(req.params.slug, req.user);
    return success(res, { data: { recipe } });
  } catch (err) { next(err); }
};

const createRecipe = async (req, res, next) => {
  try {
    const recipeData = {
      ...req.body,
    };

    // Parse ingredients if sent as JSON string
    if (typeof recipeData.ingredients === 'string') {
      recipeData.ingredients = JSON.parse(recipeData.ingredients);
    }
    if (typeof recipeData.tags === 'string') {
      recipeData.tags = JSON.parse(recipeData.tags);
    }

    // Transform ingredient fields: item -> name, amount -> quantity
    if (Array.isArray(recipeData.ingredients)) {
      recipeData.ingredients = recipeData.ingredients.map(ing => ({
        name: ing.item || ing.name,
        quantity: ing.amount || ing.quantity,
        unit: ing.unit || '',
        notes: ing.notes || '',
      }));
    }

    const recipe = await RecipeService.createRecipe(recipeData, req.user._id);
    return created(res, { data: { recipe }, message: 'Recipe created and submitted for review' });
  } catch (err) { next(err); }
};

const updateRecipe = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (typeof data.ingredients === 'string') data.ingredients = JSON.parse(data.ingredients);
    if (typeof data.tags === 'string') data.tags = JSON.parse(data.tags);

    // Transform ingredient fields: item -> name, amount -> quantity
    if (Array.isArray(data.ingredients)) {
      data.ingredients = data.ingredients.map(ing => ({
        name: ing.item || ing.name,
        quantity: ing.amount || ing.quantity,
        unit: ing.unit || '',
        notes: ing.notes || '',
      }));
    }

    const recipe = await RecipeService.updateRecipe(
      req.params.id, data, req.user._id, req.user.role === 'admin'
    );
    return success(res, { data: { recipe }, message: 'Recipe updated' });
  } catch (err) { next(err); }
};

const deleteRecipe = async (req, res, next) => {
  try {
    await RecipeService.deleteRecipe(req.params.id, req.user._id, req.user.role === 'admin');
    return success(res, { message: 'Recipe deleted' });
  } catch (err) { next(err); }
};

const getMyRecipes = async (req, res, next) => {
  try {
    const result = await RecipeService.getMyRecipes(req.user._id, req.query);
    return paginated(res, { ...result, data: result.recipes });
  } catch (err) { next(err); }
};

const getTrending = async (req, res, next) => {
  try {
    const recipes = await RecipeService.getTrending();
    return success(res, { data: { recipes } });
  } catch (err) { next(err); }
};

module.exports = { getRecipes, getRecipeBySlug, createRecipe, updateRecipe, deleteRecipe, getMyRecipes, getTrending };

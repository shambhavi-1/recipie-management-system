const Rating = require('../models/Rating.model');
const Recipe = require('../models/Recipe.model');
const { success, created } = require('../utils/apiResponse');

const rateRecipe = async (req, res, next) => {
  try {
    const { recipeId } = req.params;
    const { value } = req.body;

    console.log('Rating request:', { recipeId, value, userId: req.user?._id, body: req.body });

    // Validate
    if (!value || value < 1 || value > 5) {
      console.log('Rating validation failed: value =', value);
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Rating must be between 1 and 5' },
      });
    }

    // Check recipe exists
    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
      return res.status(404).json({ success: false, error: { message: 'Recipe not found' } });
    }

    // Can't rate own recipe
    const authorId = recipe.author?._id?.toString() || recipe.author?.toString();
    const userId = req.user._id?.toString();
    console.log('Checking self-rating:', { authorId, userId });
    if (authorId && authorId === userId) {
      return res.status(400).json({
        success: false,
        error: { code: 'SELF_RATING', message: 'You cannot rate your own recipe' },
      });
    }

    // Upsert rating
    const rating = await Rating.findOneAndUpdate(
      { recipe: recipeId, user: req.user._id },
      { value },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // Manually trigger aggregation since findOneAndUpdate doesn't trigger post-save
    const stats = await Rating.aggregate([
      { $match: { recipe: recipe._id } },
      { $group: { _id: '$recipe', avg: { $avg: '$value' }, count: { $sum: 1 } } },
    ]);
    await Recipe.findByIdAndUpdate(recipeId, {
      avgRating: stats[0]?.avg ? parseFloat(stats[0].avg.toFixed(1)) : 0,
      ratingCount: stats[0]?.count || 0,
    });

    return success(res, { data: { rating }, message: 'Rating submitted' });
  } catch (err) { next(err); }
};

const deleteRating = async (req, res, next) => {
  try {
    const rating = await Rating.findOneAndDelete({
      recipe: req.params.recipeId,
      user: req.user._id,
    });

    if (!rating) {
      return res.status(404).json({ success: false, error: { message: 'Rating not found' } });
    }

    // Recompute
    const stats = await Rating.aggregate([
      { $match: { recipe: rating.recipe } },
      { $group: { _id: '$recipe', avg: { $avg: '$value' }, count: { $sum: 1 } } },
    ]);
    await Recipe.findByIdAndUpdate(rating.recipe, {
      avgRating: stats[0]?.avg ? parseFloat(stats[0].avg.toFixed(1)) : 0,
      ratingCount: stats[0]?.count || 0,
    });

    return success(res, { message: 'Rating removed' });
  } catch (err) { next(err); }
};

const getMyRating = async (req, res, next) => {
  try {
    const rating = await Rating.findOne({ recipe: req.params.recipeId, user: req.user._id });
    return success(res, { data: { rating } });
  } catch (err) { next(err); }
};

module.exports = { rateRecipe, deleteRating, getMyRating };

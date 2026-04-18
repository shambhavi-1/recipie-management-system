const Recipe = require('../models/Recipe.model');
const RecipeVersion = require('../models/RecipeVersion.model');
const Category = require('../models/Category.model');
const { parsePagination } = require('../utils/paginate');
const { indexRecipe, removeFromIndex } = require('./search.service');
const { notifyAdminPending } = require('./socket.service');
const diffSummary = require('../utils/diffSummary');
const cloudinary = require('../config/cloudinary');

const hasCloudinaryConfig =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

const resolveCategoryId = async (value) => {
  const mongoose = require('mongoose');
  if (!value) return value;
  if (mongoose.isValidObjectId(value)) return value;
  const cat = await Category.findOne({
    $or: [
      { name: { $regex: new RegExp(value, 'i') } },
      { slug: value.toLowerCase() },
    ],
  });
  return cat ? cat._id : undefined;
};

class RecipeService {
  /**
   * Get paginated, filtered, sorted recipes (public).
   * Tries Elasticsearch first, falls back to MongoDB.
   */
  static async getRecipes(query) {
    // Try ES first
    try {
      const { searchRecipes } = require('./search.service');
      const esResult = await searchRecipes(query);
      if (esResult) {
        // Hydrate from Mongo to get populated author/category
        const ids = esResult.hits.map((h) => h._id);
        const recipes = await Recipe.find({ _id: { $in: ids }, status: 'published' })
          .populate('author', 'displayName avatar username')
          .populate('category', 'name slug icon color')
          .lean();
        // Preserve ES relevance order
        const ordered = ids.map((id) => recipes.find((r) => r._id.toString() === id)).filter(Boolean);
        return { recipes: ordered, total: esResult.total, page: esResult.page, limit: esResult.limit };
      }
    } catch { /* ES failed — fall through to Mongo */ }

    // ── MongoDB fallback ──
    const { page, limit, skip } = parsePagination(query);
    const filter = { status: 'published' };

    if (query.search) filter.$text = { $search: query.search };

    if (query.category) {
      const catId = await resolveCategoryId(query.category);
      if (catId) filter.category = catId;
    }

    if (query.difficulty) filter.difficulty = query.difficulty;
    if (query.minRating) filter.avgRating = { $gte: parseFloat(query.minRating) };
    if (query.dietary) filter.dietary = { $in: [query.dietary] };
    if (query.maxTime) {
      filter.$expr = { $lte: [{ $add: ['$prepTime', '$cookTime'] }, parseInt(query.maxTime)] };
    }
    if (query.tags) {
      filter.tags = { $in: query.tags.split(',').map((t) => t.trim()) };
    }

    const sortMap = {
      '-avgRating': { avgRating: -1 },
      rating: { avgRating: -1 },
      popular: { viewCount: -1 },
      trending: { avgRating: -1, viewCount: -1 },
      prepTime: { prepTime: 1 },
      totalTime: { totalTime: 1 }, // Note: Handled specially below or via field if exists
    };

    let sort = sortMap[query.sort] || { createdAt: -1 };
    
    // If we're sorting by totalTime and it's not a field, we might need a more complex sort
    // For now, sorting by prepTime + cookTime sum is best done via aggregation, 
    // but for simplicity we'll stick to prepTime if it's the primary blocker.
    if (query.sort === 'totalTime') {
      sort = { prepTime: 1, cookTime: 1 };
    }

    const [recipes, total] = await Promise.all([
      Recipe.find(filter)
        .populate('author', 'displayName avatar username')
        .populate('category', 'name slug icon color')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Recipe.countDocuments(filter),
    ]);

    return { recipes, total, page, limit };
  }

  /** Get single recipe by slug */
  static async getRecipeBySlug(slug, user = null) {
    const mongoose = require('mongoose');
    let query = { slug };
    
    // If it's a valid ObjectId, try finding by _id first
    if (mongoose.isValidObjectId(slug)) {
      query = { _id: slug };
    }

    const recipe = await Recipe.findOne(query)
      .populate('author', 'displayName avatar bio username')
      .populate('category', 'name slug icon color')
      .populate('nutritionId');

    if (!recipe && query._id) {
       // If searching by ID failed, try slug search (in case a slug looks like an ID)
       return this.getRecipeBySlug(slug, user);
    }

    if (!recipe) {
      const err = new Error('Recipe not found');
      err.statusCode = 404;
      throw err;
    }

    const isAuthor = user && recipe.author._id.toString() === user._id.toString();
    const isAdmin = user && user.role === 'admin';

    if (recipe.status !== 'published' && !isAuthor && !isAdmin) {
      const err = new Error('Recipe not available or pending moderation');
      err.statusCode = 404;
      throw err;
    }

    await Recipe.findByIdAndUpdate(recipe._id, { $inc: { viewCount: 1 } });
    return recipe;
  }

  /** Create a new recipe */
  static async createRecipe(data, userId) {
    const User = require('../models/User.model');
    const user = await User.findById(userId);

    // ── Tier Limit Enforcement (PRD §1) ──
    if (user.tier === 'free') {
      const count = await Recipe.countDocuments({ author: userId, status: { $ne: 'deleted' } });
      if (count >= 5) {
        const err = new Error('Recipe limit reached for Free tier (max 5). Please upgrade to Pro.');
        err.statusCode = 403;
        err.code = 'LIMIT_EXCEEDED';
        throw err;
      }
    }

    const categoryId = await resolveCategoryId(data.category);
    const recipeData = { ...data, author: userId, status: 'published' };
    if (categoryId) recipeData.category = categoryId;
    
    // Synchronize image (singular) and images (array)
    if (data.images?.length > 0 && (!data.image || !data.image.url)) {
        recipeData.image = data.images[0];
    } else if (data.image?.url && (!data.images || data.images.length === 0)) {
        recipeData.images = [data.image];
    }

    const doc = await Recipe.create(recipeData);

    // ── Auto Nutrition facts for Pro/Chef users ──
    if (user.tier !== 'free') {
      try {
        const { calculateNutrition } = require('./nutritionix.service');
        const nutritionData = await calculateNutrition(doc.ingredients);
        if (nutritionData) {
          const Nutrition = require('../models/Nutrition.model');
          const nutrition = await Nutrition.create({ ...nutritionData, recipe: doc._id });
          await Recipe.findByIdAndUpdate(doc._id, { nutritionId: nutrition._id });
        }
      } catch (err) {
        console.warn('⚠️  Auto nutrition calculation failed:', err.message);
      }
    }

    const recipe = await Recipe.findById(doc._id)
      .populate('author', 'displayName avatar username')
      .populate('category', 'name slug icon color')
      .populate('nutritionId');

    // Notify admin
    notifyAdminPending(recipe).catch(() => {});

    return recipe;
  }

  /**
   * Update recipe.
   * Saves a version snapshot before applying changes (PRD §7).
   * Significant edits (title/ingredients/instructions) reset published → pending.
   */
  static async updateRecipe(recipeId, data, userId, isAdmin) {
    const existing = await Recipe.findById(recipeId);
    if (!existing) {
      const err = new Error('Recipe not found');
      err.statusCode = 404;
      throw err;
    }

    if (!isAdmin && existing.author.toString() !== userId.toString()) {
      const err = new Error('Not authorized to edit this recipe');
      err.statusCode = 403;
      throw err;
    }

    // ── Version snapshot ──
    const lastVersion = await RecipeVersion.findOne({ recipe: recipeId }).sort({ version: -1 });
    await RecipeVersion.create({
      recipe: recipeId,
      version: (lastVersion?.version ?? 0) + 1,
      snapshot: existing.toObject(),
      savedBy: userId,
      changeSummary: diffSummary(existing, data),
    });

    // ── Keep recipes published on edit ──
    const updateData = { ...data };

    // Synchronize image and images on update
    if (data.images?.length > 0) {
        updateData.image = data.images[0];
    } else if (data.image?.url) {
        updateData.images = [data.image];
    }

    const updated = await Recipe.findByIdAndUpdate(recipeId, updateData, {
      new: true,
      runValidators: true,
    })
      .populate('author', 'displayName avatar username tier')
      .populate('category', 'name slug icon color');

    // ── Refresh Nutrition facts if ingredients changed and user is Pro ──
    if (updated.author.tier !== 'free' && ('ingredients' in data)) {
      try {
        const { calculateNutrition } = require('./nutritionix.service');
        const nutritionData = await calculateNutrition(updated.ingredients);
        if (nutritionData) {
          const Nutrition = require('../models/Nutrition.model');
          const nutrition = await Nutrition.findOneAndUpdate(
            { recipe: updated._id },
            { ...nutritionData },
            { upsert: true, new: true }
          );
          if (!updated.nutritionId) {
            await Recipe.findByIdAndUpdate(updated._id, { nutritionId: nutrition._id });
          }
        }
      } catch (err) {
        console.warn('⚠️  Auto nutrition update failed:', err.message);
      }
    }

    // Sync to ES if still published
    if (updated.status === 'published') {
      const { indexRecipe } = require('./search.service');
      indexRecipe(updated).catch(() => { });
    } else {
      const { removeFromIndex } = require('./search.service');
      removeFromIndex(recipeId).catch(() => { });
    }

    if (updated.status === 'pending') {
      notifyAdminPending(updated).catch(() => {});
    }

    return updated;
  }

  /** Delete recipe (soft for users, hard for admins) */
  static async deleteRecipe(recipeId, userId, isAdmin) {
    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
      const err = new Error('Recipe not found');
      err.statusCode = 404;
      throw err;
    }

    if (!isAdmin && recipe.author.toString() !== userId.toString()) {
      const err = new Error('Not authorized to delete this recipe');
      err.statusCode = 403;
      throw err;
    }

    if (isAdmin) {
      if (hasCloudinaryConfig && recipe.image?.publicId) {
        try { await cloudinary.uploader.destroy(recipe.image.publicId); } catch { }
      }
      await Recipe.findByIdAndDelete(recipeId);
      removeFromIndex(recipeId).catch(() => { });
    } else {
      recipe.status = 'deleted';
      await recipe.save();
      removeFromIndex(recipeId).catch(() => { });
    }

    return recipe;
  }

  /** Get current user's recipes */
  static async getMyRecipes(userId, query) {
    const { page, limit, skip } = parsePagination(query);
    const filter = { author: userId, status: { $ne: 'deleted' } };
    if (query.status) filter.status = query.status;

    const [recipes, total] = await Promise.all([
      Recipe.find(filter)
        .populate('category', 'name slug icon color')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Recipe.countDocuments(filter),
    ]);

    return { recipes, total, page, limit };
  }

  /** Get trending recipes */
  static async getTrending() {
    return Recipe.find({ status: 'published' })
      .populate('author', 'displayName avatar username')
      .populate('category', 'name slug icon color')
      .sort({ avgRating: -1, viewCount: -1 })
      .limit(10)
      .lean();
  }

  /** Upload image to Cloudinary */
  static async uploadImage(fileBuffer, fileName) {
    if (!hasCloudinaryConfig) {
      const err = new Error('Cloudinary is not configured');
      err.statusCode = 503;
      throw err;
    }
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'recipes',
          public_id: `recipe_${Date.now()}_${fileName}`,
          transformation: [{ width: 1200, height: 800, crop: 'fill', quality: 'auto' }],
        },
        (error, result) => {
          if (error) reject(error);
          else resolve({ url: result.secure_url, publicId: result.public_id });
        }
      );
      stream.end(fileBuffer);
    });
  }
}

module.exports = RecipeService;

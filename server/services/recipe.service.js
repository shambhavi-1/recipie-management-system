const Recipe = require('../models/Recipe.model');
const Category = require('../models/Category.model');
const { parsePagination } = require('../utils/paginate');
const cloudinary = require('../config/cloudinary');

// Check if Cloudinary is configured
const hasCloudinaryConfig = process.env.CLOUDINARY_CLOUD_NAME && 
                           process.env.CLOUDINARY_API_KEY && 
                           process.env.CLOUDINARY_API_SECRET;

class RecipeService {
  /**
   * Get paginated, filtered, sorted recipes (public)
   */
  static async getRecipes(query) {
    console.log('getRecipes called with query:', JSON.stringify(query));
    const { page, limit, skip } = parsePagination(query);
    const filter = { status: 'published' }; // Only show published recipes

    // Text search
    if (query.search) {
      filter.$text = { $search: query.search };
    }

    // Category filter - lookup by name/slug if not ObjectId
    if (query.category) {
      const mongoose = require('mongoose');
      if (mongoose.isValidObjectId(query.category)) {
        filter.category = query.category;
      } else {
        // Try to find category by name or slug
        const cat = await Category.findOne({
          $or: [
            { name: { $regex: new RegExp(query.category, 'i') } },
            { slug: query.category.toLowerCase() }
          ]
        });
        if (cat) {
          filter.category = cat._id;
        }
        // If category not found, don't filter by category (show all)
      }
    }

    // Difficulty filter
    if (query.difficulty) {
      filter.difficulty = query.difficulty;
    }

    // Rating filter
    if (query.minRating) {
      filter.avgRating = { $gte: parseFloat(query.minRating) };
    }

    // Time filter (total = prepTime + cookTime)
    if (query.maxTime) {
      filter.$expr = {
        $lte: [{ $add: ['$prepTime', '$cookTime'] }, parseInt(query.maxTime)],
      };
    }

    // Tags filter
    if (query.tags) {
      const tagsArray = query.tags.split(',').map(t => t.trim());
      filter.tags = { $in: tagsArray };
    }

    // Sort options
    let sort = { createdAt: -1 }; // default: newest
    if (query.sort === '-avgRating' || query.sort === 'rating') sort = { avgRating: -1 };
    if (query.sort === '-views' || query.sort === 'popular') sort = { viewCount: -1 };
    if (query.sort === 'trending') sort = { avgRating: -1, viewCount: -1 };
    if (query.sort === 'prepTime') sort = { $expr: { $add: ['$prepTime', '$cookTime'] } };

    console.log('Recipe query filter:', JSON.stringify(filter));
    console.log('Recipe query sort:', JSON.stringify(sort));

    const [recipes, total] = await Promise.all([
      Recipe.find(filter)
        .populate('author', 'displayName avatar')
        .populate('category', 'name slug icon color')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Recipe.countDocuments(filter),
    ]);

    console.log('Found recipes:', recipes.length, 'Total:', total);
    return { recipes, total, page, limit };
  }

  /**
   * Get single recipe by slug
   */
  static async getRecipeBySlug(slug, user = null) {
    const recipe = await Recipe.findOne({ slug })
      .populate('author', 'displayName avatar bio')
      .populate('category', 'name slug icon color');

    if (!recipe) {
      const err = new Error('Recipe not found');
      err.statusCode = 404;
      throw err;
    }

    // Access control:
    // 1. If published, anyone can see it
    // 2. If not published, only author or admin can see it
    const isAuthor = user && recipe.author._id.toString() === user._id.toString();
    const isAdmin = user && user.role === 'admin';

    if (recipe.status !== 'published' && !isAuthor && !isAdmin) {
      const err = new Error('Recipe not available or pending moderation');
      err.statusCode = 404; // Use 404 to avoid leaking existence of private recipes
      throw err;
    }

    // Increment view count
    await Recipe.findByIdAndUpdate(recipe._id, { $inc: { viewCount: 1 } });

    return recipe;
  }

  /**
   * Create a new recipe
   */
  static async createRecipe(data, userId) {
    const recipeData = {
      ...data,
      author: userId,
      status: 'pending',
    };

    // Handle category - if it's not a valid MongoID, try to find by name
    if (recipeData.category) {
      const mongoose = require('mongoose');
      if (!mongoose.isValidObjectId(recipeData.category)) {
        const cat = await Category.findOne({
          $or: [
            { name: { $regex: new RegExp(recipeData.category, 'i') } },
            { slug: recipeData.category.toLowerCase() }
          ]
        });
        if (cat) {
          recipeData.category = cat._id;
        }
      }
    }

    const recipe = await Recipe.create(recipeData);
    return Recipe.findById(recipe._id)
      .populate('author', 'displayName avatar')
      .populate('category', 'name slug icon color');
  }

  /**
   * Update recipe
   */
  static async updateRecipe(recipeId, data, userId, isAdmin) {
    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
      const err = new Error('Recipe not found');
      err.statusCode = 404;
      throw err;
    }

    if (!isAdmin && recipe.author.toString() !== userId.toString()) {
      const err = new Error('Not authorized to edit this recipe');
      err.statusCode = 403;
      throw err;
    }

    // Reset to pending on update (moderation)
    const updateData = { ...data };
    if (!isAdmin && recipe.status === 'published') {
      updateData.status = 'pending';
    }

    const updated = await Recipe.findByIdAndUpdate(recipeId, updateData, {
      new: true,
      runValidators: true,
    })
      .populate('author', 'displayName avatar')
      .populate('category', 'name slug icon color');

    return updated;
  }

  /**
   * Delete recipe (soft delete for users, hard delete for admins)
   */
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
      // Hard delete + remove Cloudinary image (only if configured)
      if (hasCloudinaryConfig && recipe.image?.publicId) {
        try { await cloudinary.uploader.destroy(recipe.image.publicId); } catch {}
      }
      await Recipe.findByIdAndDelete(recipeId);
    } else {
      // Soft delete
      recipe.status = 'deleted';
      await recipe.save();
    }

    return recipe;
  }

  /**
   * Get current user's recipes
   */
  static async getMyRecipes(userId, query) {
    const { page, limit, skip } = parsePagination(query);
    const filter = { author: userId, status: { $ne: 'deleted' } };

    if (query.status) {
      filter.status = query.status;
    }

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

  /**
   * Get trending recipes
   */
  static async getTrending() {
    const recipes = await Recipe.find({ status: 'published' })
      .populate('author', 'displayName avatar')
      .populate('category', 'name slug icon color')
      .sort({ avgRating: -1, viewCount: -1 })
      .limit(10)
      .lean();

    return recipes;
  }

  /**
   * Upload image to Cloudinary (only works if Cloudinary is configured)
   */
  static async uploadImage(fileBuffer, fileName) {
    if (!hasCloudinaryConfig) {
      throw new Error('Cloudinary is not configured');
    }
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'recipes',
          public_id: `recipe_${Date.now()}_${fileName}`,
          transformation: [
            { width: 1200, height: 800, crop: 'fill', quality: 'auto' },
          ],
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

const Recipe = require('../models/Recipe.model');
const User = require('../models/User.model');
const Rating = require('../models/Rating.model');
const Comment = require('../models/Comment.model');
const mongoose = require('mongoose');

class AnalyticsService {
  /**
   * Get personal analytics for a user
   */
  static async getUserAnalytics(userId) {
    const objectId = new mongoose.Types.ObjectId(userId);

    const [recipesStats, ratingDistribution, activityTimeline, topRecipes] = await Promise.all([
      // Basic stats
      Recipe.aggregate([
        { $match: { author: objectId, status: { $ne: 'deleted' } } },
        {
          $group: {
            _id: null,
            totalRecipes: { $sum: 1 },
            avgRating: { $avg: '$avgRating' },
            totalViews: { $sum: '$viewCount' },
            published: { $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] } },
            pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          },
        },
      ]),

      // Rating distribution (1-5 stars)
      Rating.aggregate([
        {
          $lookup: {
            from: 'recipes',
            localField: 'recipe',
            foreignField: '_id',
            as: 'recipeDoc',
          },
        },
        { $unwind: '$recipeDoc' },
        { $match: { 'recipeDoc.author': objectId } },
        { $group: { _id: '$value', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),

      // Activity timeline (last 30 days)
      Recipe.aggregate([
        {
          $match: {
            author: objectId,
            createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // Top performing recipes
      Recipe.find({ author: objectId, status: 'published' })
        .sort({ avgRating: -1, viewCount: -1 })
        .limit(5)
        .select('title slug avgRating viewCount ratingCount')
        .lean(),
    ]);

    // Total comments received
    const userRecipeIds = await Recipe.find({ author: objectId }).distinct('_id');
    const totalComments = await Comment.countDocuments({
      recipe: { $in: userRecipeIds },
      isDeleted: false,
    });

    return {
      stats: recipesStats[0] || { totalRecipes: 0, avgRating: 0, totalViews: 0, published: 0, pending: 0 },
      totalComments,
      ratingDistribution: ratingDistribution.map(r => ({ stars: r._id, count: r.count })),
      activityTimeline,
      topRecipes,
    };
  }

  /**
   * Get admin system-wide analytics
   */
  static async getAdminAnalytics() {
    const [
      totalUsers,
      totalRecipes,
      totalRatings,
      totalComments,
      userGrowth,
      recipeSubmissions,
      topRatedRecipes,
      categoryBreakdown,
      recentActivity,
    ] = await Promise.all([
      User.countDocuments(),
      Recipe.countDocuments({ status: { $ne: 'deleted' } }),
      Rating.countDocuments(),
      Comment.countDocuments({ isDeleted: false }),

      // User growth (last 30 days)
      User.aggregate([
        { $match: { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),

      // Recipe submissions (last 30 days)
      Recipe.aggregate([
        { $match: { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),

      // Top rated recipes
      Recipe.find({ status: 'published' })
        .sort({ avgRating: -1, ratingCount: -1 })
        .limit(10)
        .populate('author', 'displayName')
        .populate('category', 'name')
        .select('title slug avgRating ratingCount viewCount')
        .lean(),

      // Recipes per category
      Recipe.aggregate([
        { $match: { status: 'published' } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        {
          $lookup: {
            from: 'categories',
            localField: '_id',
            foreignField: '_id',
            as: 'categoryDoc',
          },
        },
        { $unwind: '$categoryDoc' },
        { $project: { name: '$categoryDoc.name', count: 1 } },
        { $sort: { count: -1 } },
      ]),

      // Recent activity
      Recipe.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('author', 'displayName')
        .select('title status createdAt')
        .lean(),
    ]);

    // Pending counts
    const pendingRecipes = await Recipe.countDocuments({ status: 'pending' });
    const flaggedComments = await Comment.countDocuments({ isFlagged: true, isDeleted: false });

    return {
      overview: { totalUsers, totalRecipes, totalRatings, totalComments, pendingRecipes, flaggedComments },
      userGrowth,
      recipeSubmissions,
      topRatedRecipes,
      categoryBreakdown,
      recentActivity,
    };
  }
}

module.exports = AnalyticsService;

const Recipe = require('../models/Recipe.model');
const User = require('../models/User.model');
const Rating = require('../models/Rating.model');
const Comment = require('../models/Comment.model');
const Bookmark = require('../models/Bookmark.model');
const Category = require('../models/Category.model');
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
            avgCalories: { $avg: '$nutritionFacts.calories' },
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

    const userDoc = await User.findById(objectId).select('bookmarks').lean();
    const totalBookmarks = userDoc?.bookmarks?.length || 0;

    return {
      stats: recipesStats[0] || { totalRecipes: 0, avgRating: 0, totalViews: 0, avgCalories: 0, published: 0, pending: 0 },
      totalComments,
      totalBookmarks,
      ratingDistribution: ratingDistribution.map(r => ({ stars: r._id, count: r.count })),
      activityTimeline,
      topRecipes,
    };
  }

  /**
   * Get admin system-wide analytics with time-period filtering
   */
  static async getAdminAnalytics(period = '30d') {
    let startDate;
    let groupFormat;
    let daysToFill;
    let step = 'day';

    switch (period) {
      case '7d':
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        groupFormat = '%Y-%m-%d';
        daysToFill = 7;
        break;
      case '12w':
        startDate = new Date(Date.now() - 84 * 24 * 60 * 60 * 1000); // 12 weeks
        groupFormat = '%G-W%V'; // ISO Week
        daysToFill = 12;
        step = 'week';
        break;
      case '12m':
        startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000); // 1 year
        groupFormat = '%Y-%m';
        daysToFill = 12;
        step = 'month';
        break;
      case '30d':
      default:
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        groupFormat = '%Y-%m-%d';
        daysToFill = 30;
    }

    const [
      totalUsers,
      totalRecipes,
      totalRatings,
      totalComments,
      userGrowthRaw,
      recipeSubmissionsRaw,
      topRatedRecipes,
      categoryBreakdown,
      recentActivity,
    ] = await Promise.all([
      User.countDocuments(),
      Recipe.countDocuments({ status: { $ne: 'deleted' } }),
      Rating.countDocuments(),
      Comment.countDocuments({ isDeleted: false }),

      // User growth
      User.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $group: { _id: { $dateToString: { format: groupFormat, date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),

      // Recipe submissions
      Recipe.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $group: { _id: { $dateToString: { format: groupFormat, date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),

      // Top rated recipes (always top of all time/recent context)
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

    // Enhanced Zero-fill helper
    const fillZeroes = (data, count, timeframe) => {
      const result = [];
      for (let i = count - 1; i >= 0; i--) {
        const d = new Date();
        let dateStr;

        if (timeframe === 'day') {
          d.setDate(d.getDate() - i);
          dateStr = d.toISOString().split('T')[0];
        } else if (timeframe === 'week') {
          d.setDate(d.getDate() - (i * 7));
          // Get ISO week manual calculation or just approximate for label
          const Jan1st = new Date(d.getFullYear(), 0, 1);
          const daysSinceJan1st = Math.floor((d - Jan1st) / (24 * 60 * 60 * 1000));
          const weekNum = Math.ceil((daysSinceJan1st + Jan1st.getDay() + 1) / 7);
          dateStr = `${d.getFullYear()}-W${weekNum.toString().padStart(2, '0')}`;
        } else if (timeframe === 'month') {
          d.setMonth(d.getMonth() - i);
          dateStr = d.toISOString().split('T')[0].substring(0, 7);
        }

        const existing = data.find(item => item._id === dateStr);
        result.push({ _id: dateStr, count: existing ? existing.count : 0 });
      }
      return result;
    };

    const userGrowth = fillZeroes(userGrowthRaw, daysToFill, step);
    const recipeSubmissions = fillZeroes(recipeSubmissionsRaw, daysToFill, step);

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

  /**
   * Calculate trends for dashboard cards
   */
  static async getDashboardTrends() {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    const [
      usersNow, usersPrev,
      recipesNow, recipesPrev,
      commentsNow, commentsPrev
    ] = await Promise.all([
      User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      User.countDocuments({ createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo } }),
      Recipe.countDocuments({ createdAt: { $gte: thirtyDaysAgo }, status: { $ne: 'deleted' } }),
      Recipe.countDocuments({ createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo }, status: { $ne: 'deleted' } }),
      Comment.countDocuments({ createdAt: { $gte: thirtyDaysAgo }, isDeleted: false }),
      Comment.countDocuments({ createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo }, isDeleted: false }),
    ]);

    const calcTrend = (now, prev) => {
      if (prev === 0) return now > 0 ? 100 : 0;
      return Math.round(((now - prev) / prev) * 100);
    };

    return {
      users:    { trend: usersNow >= usersPrev ? 'up' : 'down', value: `${Math.abs(calcTrend(usersNow, usersPrev))}%` },
      recipes:  { trend: recipesNow >= recipesPrev ? 'up' : 'down', value: `${Math.abs(calcTrend(recipesNow, recipesPrev))}%` },
      comments: { trend: commentsNow >= commentsPrev ? 'up' : 'down', value: `${Math.abs(calcTrend(commentsNow, commentsPrev))}%` },
    };
  }
}

module.exports = AnalyticsService;

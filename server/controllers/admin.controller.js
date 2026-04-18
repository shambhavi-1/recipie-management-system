const mongoose = require('mongoose');
const Recipe = require('../models/Recipe.model');
const User = require('../models/User.model');
const Comment = require('../models/Comment.model');
const Category = require('../models/Category.model');
const Session = require('../models/Session.model');
const AuditLog = require('../models/AuditLog.model');
const RecipeVersion = require('../models/RecipeVersion.model');
const Rating = require('../models/Rating.model');
const { Parser } = require('json2csv');
const { notify, notifyAdmins } = require('../services/notification.service');
const { indexRecipe, removeFromIndex } = require('../services/search.service');
const { success, paginated } = require('../utils/apiResponse');
const { parsePagination } = require('../utils/paginate');
const AnalyticsService = require('../services/analytics.service');

// ─── Stats ───

const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalRecipes,
      pendingRecipes,
      totalUsers,
      totalComments,
      flaggedComments,
      totalCategories,
      trends,
    ] = await Promise.all([
      Recipe.countDocuments({ status: { $ne: 'deleted' } }),
      Recipe.countDocuments({ status: 'pending' }),
      User.countDocuments(),
      Comment.countDocuments({ isDeleted: false }),
      Comment.countDocuments({ isFlagged: true, isDeleted: false }),
      Category.countDocuments({ isActive: true }),
      AnalyticsService.getDashboardTrends(),
    ]);

    return success(res, { 
      data: { 
        totalRecipes, 
        pendingRecipes, 
        totalUsers, 
        totalComments, 
        flaggedComments, 
        totalCategories,
        trends,
      } 
    });
  } catch (err) { next(err); }
};

// ─── Audit Helper ───
const audit = (adminId, action, targetModel, targetId, details, ip) =>
  AuditLog.create({ admin: adminId, action, target: { model: targetModel, id: targetId }, details, ip });

// ─── Recipe Moderation ───

const getAdminRecipes = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    else filter.status = { $ne: 'deleted' };

    if (req.query.search) {
      const users = await User.find({ 
        $or: [
          { displayName: { $regex: req.query.search, $options: 'i' } },
          { email: { $regex: req.query.search, $options: 'i' } },
          { username: { $regex: req.query.search, $options: 'i' } }
        ]
      }).select('_id');
      const userIds = users.map(u => u._id);
      
      filter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { author: { $in: userIds } }
      ];
    }

    const [recipes, total] = await Promise.all([
      Recipe.find(filter)
        .populate('author', 'displayName email avatar username')
        .populate('category', 'name slug')
        .sort({ createdAt: -1 })
        .skip(skip).limit(limit).lean(),
      Recipe.countDocuments(filter),
    ]);

    return paginated(res, { data: recipes, page, limit, total });
  } catch (err) { next(err); }
};

const updateRecipeStatus = async (req, res, next) => {
  try {
    const { status, reason } = req.body;
    if (!['published', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, error: { message: 'Invalid status' } });
    }

    const recipe = await Recipe.findByIdAndUpdate(
      req.params.id, { status }, { new: true }
    ).populate('author', 'displayName email').populate('category', 'name');

    if (!recipe) return res.status(404).json({ success: false, error: { message: 'Recipe not found' } });

    // Audit log
    await audit(req.user._id, `recipe.${status}`, 'Recipe', recipe._id, { reason }, req.ip);

    // ES sync
    if (status === 'published') indexRecipe(recipe).catch(() => {});
    else removeFromIndex(recipe._id).catch(() => {});

    // Notify author
    const notifType = status === 'published' ? 'recipe_approved' : status === 'rejected' ? 'recipe_rejected' : null;
    if (notifType) {
      await notify({
        recipientId: recipe.author._id,
        type:        notifType,
        message:     status === 'published'
          ? `Your recipe "${recipe.title}" has been approved and published!`
          : `Your recipe "${recipe.title}" was rejected. ${reason || ''}`,
        link:        `/recipes/${recipe.slug}`,
        actorId:     req.user._id,
      });
    }

    return success(res, { data: { recipe }, message: `Recipe ${status}` });
  } catch (err) { next(err); }
};

const bulkUpdateRecipeStatus = async (req, res, next) => {
  try {
    const { ids, status, reason } = req.body;
    if (!ids || !Array.isArray(ids)) return res.status(400).json({ success: false, error: { message: 'IDs array required' } });
    if (!['published', 'rejected'].includes(status)) return res.status(400).json({ success: false, error: { message: 'Invalid status' } });

    const results = { succeeded: [], failed: [] };

    await Promise.all(ids.map(async (id) => {
      try {
        const recipe = await Recipe.findByIdAndUpdate(id, { status }, { new: true }).populate('author', 'displayName email').populate('category', 'name');
        if (!recipe) throw new Error('Recipe not found');

        // ES sync and notification logic same as single
        if (status === 'published') indexRecipe(recipe).catch(() => {});
        else removeFromIndex(recipe._id).catch(() => {});

        const notifType = status === 'published' ? 'recipe_approved' : 'recipe_rejected';
        await notify({
          recipientId: recipe.author._id,
          type:        notifType,
          message:     status === 'published'
            ? `Your recipe "${recipe.title}" has been approved and published!`
            : `Your recipe "${recipe.title}" was rejected. ${reason || ''}`,
          link:        `/recipes/${recipe.slug}`,
          actorId:     req.user._id,
        });

        results.succeeded.push(id);
      } catch (err) {
        results.failed.push({ id, reason: err.message });
      }
    }));

    await audit(req.user._id, `recipe.bulk_${status}`, 'Recipe', null, { ids, results }, req.ip);
    return success(res, { data: results, message: `Bulk update complete: ${results.succeeded.length} succeeded, ${results.failed.length} failed` });
  } catch (err) { next(err); }
};

const hardDeleteRecipe = async (req, res, next) => {
  try {
    const { id } = req.params;
    const recipe = await Recipe.findById(id);
    if (!recipe) return res.status(404).json({ success: false, error: { message: 'Recipe not found' } });

    // 1. Cleanup associated data
    await Promise.all([
      Comment.deleteMany({ recipeId: id }),
      Rating.deleteMany({ recipeId: id }),
      RecipeVersion.deleteMany({ recipeId: id }),
      // Remove from Elasticsearch index
      removeFromIndex(id).catch(() => {})
    ]);

    // 2. Final deletion from DB
    await Recipe.findByIdAndDelete(id);

    // 3. Audit log
    await audit(req.user._id, 'recipe.hard_delete', 'Recipe', id, { title: recipe.title }, req.ip);

    return success(res, { message: 'Narrative and all associated data permanently erased' });
  } catch (err) { next(err); }
};

const bulkHardDeleteRecipes = async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids)) return res.status(400).json({ success: false, error: { message: 'IDs array required' } });

    const results = { succeeded: [], failed: [] };

    await Promise.all(ids.map(async (id) => {
      try {
        const recipe = await Recipe.findById(id);
        if (!recipe) throw new Error('Recipe not found');

        await Promise.all([
          Comment.deleteMany({ recipeId: id }),
          Rating.deleteMany({ recipeId: id }),
          RecipeVersion.deleteMany({ recipeId: id }),
          removeFromIndex(id).catch(() => {})
        ]);

        await Recipe.findByIdAndDelete(id);
        results.succeeded.push(id);
      } catch (err) {
        results.failed.push({ id, reason: err.message });
      }
    }));

    await audit(req.user._id, 'recipe.bulk_hard_delete', 'Recipe', null, { ids, results }, req.ip);
    return success(res, { data: results, message: `Bulk erasure partial: ${results.succeeded.length} succeeded` });
  } catch (err) { next(err); }
};

// ─── User Management ───

const getAdminUsers = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = {};
    if (req.query.search) {
      filter.$or = [
        { displayName: { $regex: req.query.search, $options: 'i' } },
        { email:       { $regex: req.query.search, $options: 'i' } },
        { username:    { $regex: req.query.search, $options: 'i' } },
      ];
    }
    if (req.query.role)   filter.role   = req.query.role;
    if (req.query.status) filter.status = req.query.status;

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);

    const usersWithCount = await Promise.all(
      users.map(async (user) => {
        const recipeCount = await Recipe.countDocuments({ author: user._id, status: { $ne: 'deleted' } });
        return { ...user, recipeCount };
      })
    );

    return paginated(res, { data: usersWithCount, page, limit, total });
  } catch (err) {
    console.error('[AdminController] getAdminUsers Error:', err);
    next(err);
  }
};

const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, error: { message: 'Invalid role' } });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) return res.status(404).json({ success: false, error: { message: 'User not found' } });

    await audit(req.user._id, 'user.role_updated', 'User', user._id, { role }, req.ip);
    return success(res, { data: { user }, message: `User role updated to ${role}` });
  } catch (err) { next(err); }
};

const updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({ success: false, error: { message: 'Invalid status' } });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!user) return res.status(404).json({ success: false, error: { message: 'User not found' } });

    if (status === 'suspended') {
      await Session.updateMany({ user: user._id }, { isValid: false });
    }

    await audit(req.user._id, `user.${status}`, 'User', user._id, {}, req.ip);

    // Notify admins about account status change
    notifyAdmins({
      type: status === 'suspended' ? 'user_suspended' : 'user_activated',
      message: status === 'suspended'
        ? `🚫 Account suspended: ${user.displayName} (${user.email})`
        : `✅ Account re-activated: ${user.displayName} (${user.email})`,
      link: '/admin/users',
      actorId: req.user._id,
    }).catch(() => {});

    return success(res, { data: { user }, message: `User ${status}` });
  } catch (err) { next(err); }
};

// ─── Comment Moderation ───

const getAdminComments = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = { isDeleted: false };
    if (req.query.flagged === 'true') filter.isFlagged = true;

    const [comments, total] = await Promise.all([
      Comment.find(filter)
        .populate('author', 'displayName email avatar')
        .populate('recipe', 'title slug')
        .sort({ createdAt: -1 })
        .skip(skip).limit(limit).lean(),
      Comment.countDocuments(filter),
    ]);

    return paginated(res, { data: comments, page, limit, total });
  } catch (err) { next(err); }
};

const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true, content: '[deleted by admin]' },
      { new: true }
    );
    if (!comment) return res.status(404).json({ success: false, error: { message: 'Comment not found' } });

    await audit(req.user._id, 'comment.deleted', 'Comment', comment._id, {}, req.ip);
    return success(res, { message: 'Comment deleted' });
  } catch (err) { next(err); }
};

const flagComment = async (req, res, next) => {
  try {
    const comment = await Comment.findByIdAndUpdate(
      req.params.id, { isFlagged: req.body.flagged ?? true }, { new: true }
    );
    if (!comment) return res.status(404).json({ success: false, error: { message: 'Comment not found' } });
    return success(res, { data: { comment }, message: 'Comment flag updated' });
  } catch (err) { next(err); }
};

// ─── Rating Moderation ───

const getAdminRatings = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);

    const [ratings, total] = await Promise.all([
      Rating.find()
        .populate('user', 'displayName email avatar')
        .populate('recipe', 'title slug')
        .sort({ createdAt: -1 })
        .skip(skip).limit(limit).lean(),
      Rating.countDocuments(),
    ]);

    return paginated(res, { data: ratings, page, limit, total });
  } catch (err) { next(err); }
};

const deleteAdminRating = async (req, res, next) => {
  try {
    const rating = await Rating.findOneAndDelete({ _id: req.params.id });
    if (!rating) return res.status(404).json({ success: false, error: { message: 'Rating not found' } });
    
    await audit(req.user._id, 'rating.deleted', 'Rating', rating._id, {}, req.ip);
    return success(res, { message: 'Rating deleted' });
  } catch (err) { next(err); }
};

// ─── Audit Log ───

const getAuditLogs = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = {};
    if (req.query.adminId) filter.admin = req.query.adminId;
    if (req.query.action)  filter.action = { $regex: req.query.action, $options: 'i' };

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .populate('admin', 'displayName email')
        .sort({ createdAt: -1 })
        .skip(skip).limit(limit).lean(),
      AuditLog.countDocuments(filter),
    ]);

    return paginated(res, { data: logs, page, limit, total });
  } catch (err) { next(err); }
};

// ─── Recipe Version History ───

const getRecipeVersions = async (req, res, next) => {
  try {
    const versions = await RecipeVersion.find({ recipe: req.params.recipeId })
      .populate('savedBy', 'displayName')
      .sort({ version: -1 })
      .limit(20)
      .lean();
    return success(res, { data: { versions } });
  } catch (err) { next(err); }
};


// ─── Social Analytics ───

const getTopFollowedUsers = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);

    const [users, total] = await Promise.all([
      User.find({ followerCount: { $gt: 0 } })
        .sort({ followerCount: -1 })
        .skip(skip)
        .limit(limit)
        .select('displayName username avatar followerCount followingCount email')
        .lean(),
      User.countDocuments({ followerCount: { $gt: 0 } }),
    ]);

    // Attach recipe counts
    const usersWithRecipes = await Promise.all(
      users.map(async (user) => {
        const recipeCount = await Recipe.countDocuments({
          author: user._id,
          status: 'published',
        });
        return { ...user, recipeCount };
      })
    );

    return paginated(res, { data: usersWithRecipes, page, limit, total });
  } catch (err) { next(err); }
};


const exportAuditLogs = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.adminId) filter.admin = req.query.adminId;
    
    const logs = await AuditLog.find(filter)
      .populate('admin', 'displayName email')
      .sort({ createdAt: -1 })
      .limit(1000)
      .lean();

    const fields = ['createdAt', 'admin.displayName', 'admin.email', 'action', 'target.model', 'target.id', 'ip'];
    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(logs);

    res.header('Content-Type', 'text/csv');
    res.attachment(`audit-logs-${new Date().toISOString().split('T')[0]}.csv`);
    return res.send(csv);
  } catch (err) { next(err); }
};

module.exports = {
  getAdminRecipes, updateRecipeStatus, bulkUpdateRecipeStatus,
  hardDeleteRecipe, bulkHardDeleteRecipes,
  getAdminUsers, updateUserRole, updateUserStatus,
  getAdminComments, deleteComment, flagComment,
  getAdminRatings, deleteAdminRating,
  getAuditLogs, exportAuditLogs,
  getRecipeVersions,
  getAdminStats,
  getTopFollowedUsers,
};

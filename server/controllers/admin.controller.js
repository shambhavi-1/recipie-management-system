const Recipe = require('../models/Recipe.model');
const User = require('../models/User.model');
const Comment = require('../models/Comment.model');
const Session = require('../models/Session.model');
const { success, paginated } = require('../utils/apiResponse');
const { parsePagination } = require('../utils/paginate');

// ─── Recipe Moderation ───

const getAdminRecipes = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    else filter.status = { $ne: 'deleted' };

    const [recipes, total] = await Promise.all([
      Recipe.find(filter)
        .populate('author', 'displayName email avatar')
        .populate('category', 'name slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Recipe.countDocuments(filter),
    ]);

    return paginated(res, { data: recipes, page, limit, total });
  } catch (err) { next(err); }
};

const updateRecipeStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['published', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, error: { message: 'Invalid status' } });
    }

    const recipe = await Recipe.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('author', 'displayName').populate('category', 'name');

    if (!recipe) {
      return res.status(404).json({ success: false, error: { message: 'Recipe not found' } });
    }

    return success(res, { data: { recipe }, message: `Recipe ${status}` });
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
        { email: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    if (req.query.role) filter.role = req.query.role;
    if (req.query.status) filter.status = req.query.status;

    const [users, total] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    // Add recipe count per user
    const usersWithCount = await Promise.all(
      users.map(async (user) => {
        const recipeCount = await Recipe.countDocuments({ author: user._id, status: { $ne: 'deleted' } });
        return { ...user, recipeCount };
      })
    );

    return paginated(res, { data: usersWithCount, page, limit, total });
  } catch (err) { next(err); }
};

const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, error: { message: 'Invalid role' } });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) {
      return res.status(404).json({ success: false, error: { message: 'User not found' } });
    }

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
    if (!user) {
      return res.status(404).json({ success: false, error: { message: 'User not found' } });
    }

    // If suspending, invalidate all sessions
    if (status === 'suspended') {
      await Session.updateMany({ user: user._id }, { isValid: false });
    }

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
        .skip(skip)
        .limit(limit)
        .lean(),
      Comment.countDocuments(filter),
    ]);

    return paginated(res, { data: comments, page, limit, total });
  } catch (err) { next(err); }
};

module.exports = {
  getAdminRecipes, updateRecipeStatus,
  getAdminUsers, updateUserRole, updateUserStatus,
  getAdminComments,
};

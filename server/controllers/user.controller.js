const User = require('../models/User.model');
const Bookmark = require('../models/Bookmark.model');
const Recipe = require('../models/Recipe.model');
const bcrypt = require('bcryptjs');
const { success } = require('../utils/apiResponse');
const cloudinary = require('../config/cloudinary');

// Check if Cloudinary is configured
const hasCloudinaryConfig = process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    return success(res, { data: { user } });
  } catch (err) { next(err); }
};

const updateProfile = async (req, res, next) => {
  try {
    const { displayName, bio, socialLinks } = req.body;
    const updateData = {};
    if (displayName) updateData.displayName = displayName;
    if (bio !== undefined) updateData.bio = bio;
    if (socialLinks) updateData.socialLinks = socialLinks;

    // Handle avatar upload (only if Cloudinary is configured)
    if (req.file && hasCloudinaryConfig) {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'avatars', transformation: [{ width: 200, height: 200, crop: 'fill' }] },
          (err, result) => err ? reject(err) : resolve(result)
        );
        stream.end(req.file.buffer);
      });
      updateData.avatar = result.secure_url;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updateData, { new: true, runValidators: true });
    return success(res, { data: { user }, message: 'Profile updated' });
  } catch (err) { next(err); }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, error: { message: 'Current password is incorrect' } });
    }

    user.password = newPassword;
    await user.save();

    return success(res, { message: 'Password changed successfully' });
  } catch (err) { next(err); }
};

const getBookmarks = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'bookmarks',
      populate: [
        { path: 'author', select: 'displayName avatar' },
        { path: 'category', select: 'name slug icon color' },
      ],
    });
    return success(res, { data: { bookmarks: user.bookmarks || [] } });
  } catch (err) { next(err); }
};

const toggleBookmark = async (req, res, next) => {
  try {
    const { recipeId } = req.params;
    const user = await User.findById(req.user._id);

    const isBookmarked = user.bookmarks.includes(recipeId);
    if (isBookmarked) {
      user.bookmarks = user.bookmarks.filter(id => id.toString() !== recipeId);
      await user.save();
      return success(res, { data: { bookmarked: false }, message: 'Bookmark removed' });
    } else {
      user.bookmarks.push(recipeId);
      await user.save();
      return success(res, { data: { bookmarked: true }, message: 'Recipe bookmarked' });
    }
  } catch (err) { next(err); }
};

const checkBookmark = async (req, res, next) => {
  try {
    const { recipeId } = req.params;
    const user = await User.findById(req.user._id);
    const isBookmarked = user.bookmarks.some(id => id.toString() === recipeId);
    return success(res, { data: { isBookmarked } });
  } catch (err) { next(err); }
};

const deleteAccount = async (req, res, next) => {
  try {
    const Session = require('../models/Session.model');
    await Session.updateMany({ user: req.user._id }, { isValid: false });
    await User.findByIdAndDelete(req.user._id);
    res.clearCookie('jwt');
    return success(res, { message: 'Account deleted' });
  } catch (err) { next(err); }
};

/** GET /users/u/:username — public profile (no auth) */
const getPublicProfile = async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('displayName username avatar bio followerCount followingCount socialLinks createdAt')
      .lean();
    if (!user) return res.status(404).json({ success: false, error: { message: 'User not found' } });
    const recipeCount = await Recipe.countDocuments({ author: user._id, status: 'published' });
    return success(res, { data: { user: { ...user, recipeCount } } });
  } catch (err) { next(err); }
};

/** GET /users/u/:username/recipes — published recipes by user (no auth) */
const getPublicUserRecipes = async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select('_id').lean();
    if (!user) return res.status(404).json({ success: false, error: { message: 'User not found' } });

    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 12);
    const skip  = (page - 1) * limit;

    const [recipes, total] = await Promise.all([
      Recipe.find({ author: user._id, status: 'published' })
        .populate('author', 'displayName avatar username')
        .populate('category', 'name slug icon color')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Recipe.countDocuments({ author: user._id, status: 'published' }),
    ]);

    return res.json({
      success: true,
      data: recipes,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) { next(err); }
};

module.exports = {
  getProfile, updateProfile, changePassword,
  getBookmarks, toggleBookmark, checkBookmark,
  deleteAccount, getPublicProfile, getPublicUserRecipes,
};

const Follow = require('../models/Follow.model');
const User = require('../models/User.model');
const Recipe = require('../models/Recipe.model');
const { notify } = require('../services/notification.service');
const { success, paginated } = require('../utils/apiResponse');
const { parsePagination } = require('../utils/paginate');

/** POST /social/follow/:userId */
const followUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const followerId = req.user._id;

    if (userId === followerId.toString()) {
      return res.status(400).json({ success: false, error: { code: 'SELF_FOLLOW', message: 'You cannot follow yourself' } });
    }

    const target = await User.findById(userId);
    if (!target) return res.status(404).json({ success: false, error: { message: 'User not found' } });

    // findOrCreate pattern — 409 if already following
    await Follow.create({ follower: followerId, following: userId });

    // Notify followed user
    await notify({
      recipientId: userId,
      type:        'new_follower',
      message:     `${req.user.displayName} started following you`,
      link:        `/profile/${req.user.username || req.user._id}`,
      actorId:     followerId,
    });

    return success(res, { message: 'Followed successfully' });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, error: { code: 'ALREADY_FOLLOWING', message: 'Already following this user' } });
    }
    next(err);
  }
};

/** DELETE /social/follow/:userId */
const unfollowUser = async (req, res, next) => {
  try {
    const doc = await Follow.findOneAndDelete({
      follower:  req.user._id,
      following: req.params.userId,
    });

    if (!doc) return res.status(404).json({ success: false, error: { message: 'Not following this user' } });

    return success(res, { message: 'Unfollowed successfully' });
  } catch (err) { next(err); }
};

/** GET /social/followers/:userId */
const getFollowers = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const [docs, total] = await Promise.all([
      Follow.find({ following: req.params.userId })
        .populate('follower', 'displayName avatar username isVerifiedChef')
        .skip(skip).limit(limit).lean(),
      Follow.countDocuments({ following: req.params.userId }),
    ]);
    return paginated(res, { data: docs.map((d) => d.follower), page, limit, total });
  } catch (err) { next(err); }
};

/** GET /social/following/:userId */
const getFollowing = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const [docs, total] = await Promise.all([
      Follow.find({ follower: req.params.userId })
        .populate('following', 'displayName avatar username isVerifiedChef')
        .skip(skip).limit(limit).lean(),
      Follow.countDocuments({ follower: req.params.userId }),
    ]);
    return paginated(res, { data: docs.map((d) => d.following), page, limit, total });
  } catch (err) { next(err); }
};

/** GET /social/feed  — recipes from followed authors */
const getFeed = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);

    // Get all author IDs the current user follows
    const follows = await Follow.find({ follower: req.user._id }).select('following').lean();
    const authorIds = follows.map((f) => f.following);

    const [recipes, total] = await Promise.all([
      Recipe.find({ author: { $in: authorIds }, status: 'published' })
        .populate('author', 'displayName avatar username')
        .populate('category', 'name slug icon color')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Recipe.countDocuments({ author: { $in: authorIds }, status: 'published' }),
    ]);

    return paginated(res, { data: recipes, page, limit, total });
  } catch (err) { next(err); }
};

/** GET /social/check/:userId — is the current user following this user? */
const checkFollow = async (req, res, next) => {
  try {
    const exists = await Follow.exists({ follower: req.user._id, following: req.params.userId });
    return success(res, { data: { isFollowing: !!exists } });
  } catch (err) { next(err); }
};

module.exports = { followUser, unfollowUser, getFollowers, getFollowing, getFeed, checkFollow };

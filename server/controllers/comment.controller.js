const Comment = require('../models/Comment.model');
const Recipe = require('../models/Recipe.model');
const { success, created, paginated } = require('../utils/apiResponse');
const { parsePagination } = require('../utils/paginate');
const { containsProfanity } = require('../utils/profanityFilter');
const { notifyAdmins } = require('../services/notification.service');

const getComments = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = { recipe: req.params.recipeId, isDeleted: false };

    const [comments, total] = await Promise.all([
      Comment.find(filter)
        .populate('author', 'displayName avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Comment.countDocuments(filter),
    ]);

    return paginated(res, { data: comments, page, limit, total });
  } catch (err) { next(err); }
};

const addComment = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.recipeId);
    if (!recipe) {
      return res.status(404).json({ success: false, error: { message: 'Recipe not found' } });
    }

    const isFlagged = containsProfanity(req.body.content);
    const comment = await Comment.create({
      recipe: req.params.recipeId,
      author: req.user._id,
      content: req.body.content,
      isFlagged,
    });

    const populated = await Comment.findById(comment._id).populate('author', 'displayName avatar');

    // Notify admins if comment contains profanity
    if (isFlagged) {
      notifyAdmins({
        type: 'flagged_comment',
        message: `⚠️ Flagged comment on "${recipe.title}" by ${req.user.displayName}: "${req.body.content.substring(0, 60)}..."`,
        link: '/admin/comments',
        actorId: req.user._id,
      }).catch(() => {});
    }

    return created(res, { data: { comment: populated }, message: 'Comment added' });
  } catch (err) { next(err); }
};

const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ success: false, error: { message: 'Comment not found' } });
    }

    // Only author or admin can delete
    if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: { message: 'Not authorized' } });
    }

    comment.isDeleted = true;
    await comment.save();

    return success(res, { message: 'Comment deleted' });
  } catch (err) { next(err); }
};

const flagComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ success: false, error: { message: 'Comment not found' } });
    }

    comment.isFlagged = true;
    await comment.save();

    return success(res, { message: 'Comment flagged for review' });
  } catch (err) { next(err); }
};

module.exports = { getComments, addComment, deleteComment, flagComment };

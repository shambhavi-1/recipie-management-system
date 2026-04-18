const Collection = require('../models/Collection.model');
const Recipe = require('../models/Recipe.model');
const { success, paginated } = require('../utils/apiResponse');
const { parsePagination } = require('../utils/paginate');

/** GET /collections */
const getMyCollections = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const [collections, total] = await Promise.all([
      Collection.find({ owner: req.user._id })
        .sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
      Collection.countDocuments({ owner: req.user._id }),
    ]);
    return paginated(res, { data: collections, page, limit, total });
  } catch (err) { next(err); }
};

/** GET /collections/:id */
const getCollection = async (req, res, next) => {
  try {
    const col = await Collection.findById(req.params.id)
      .populate({ path: 'recipes', populate: [
        { path: 'author', select: 'displayName avatar username' },
        { path: 'category', select: 'name slug icon color' },
      ]});

    if (!col) return res.status(404).json({ success: false, error: { message: 'Collection not found' } });

    const isOwner = col.owner.toString() === req.user._id.toString();
    if (col.visibility === 'private' && !isOwner) {
      return res.status(403).json({ success: false, error: { message: 'This collection is private' } });
    }

    return success(res, { data: { collection: col } });
  } catch (err) { next(err); }
};

/** GET /collections/shared/:token */
const getSharedCollection = async (req, res, next) => {
  try {
    const col = await Collection.findOne({ shareToken: req.params.token, visibility: 'public' })
      .populate({ path: 'recipes', populate: [
        { path: 'author', select: 'displayName avatar username' },
        { path: 'category', select: 'name slug icon color' },
      ]});

    if (!col) return res.status(404).json({ success: false, error: { message: 'Collection not found or no longer public' } });
    return success(res, { data: { collection: col } });
  } catch (err) { next(err); }
};

/** POST /collections */
const createCollection = async (req, res, next) => {
  try {
    const { name, description, visibility } = req.body;

    // ── Tier Limit Enforcement (PRD §1) ──
    if (req.user.tier === 'free') {
      const count = await Collection.countDocuments({ owner: req.user._id });
      if (count >= 10) {
        return res.status(403).json({
          success: false,
          error: { code: 'LIMIT_EXCEEDED', message: 'Collection limit reached for Free tier (max 10). Please upgrade to Pro.' }
        });
      }
    }

    const col = await Collection.create({ owner: req.user._id, name, description, visibility });
    return res.status(201).json({ success: true, data: { collection: col }, message: 'Collection created' });
  } catch (err) { next(err); }
};

/** PATCH /collections/:id */
const updateCollection = async (req, res, next) => {
  try {
    const { name, description, visibility } = req.body;
    const col = await Collection.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { name, description, visibility },
      { new: true, runValidators: true }
    );
    if (!col) return res.status(404).json({ success: false, error: { message: 'Collection not found' } });
    return success(res, { data: { collection: col }, message: 'Collection updated' });
  } catch (err) { next(err); }
};

/** DELETE /collections/:id */
const deleteCollection = async (req, res, next) => {
  try {
    const col = await Collection.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!col) return res.status(404).json({ success: false, error: { message: 'Collection not found' } });
    return success(res, { message: 'Collection deleted' });
  } catch (err) { next(err); }
};

/** POST /collections/:id/recipes/:recipeId */
const addRecipe = async (req, res, next) => {
  try {
    const col = await Collection.findOne({ _id: req.params.id, owner: req.user._id });
    if (!col) return res.status(404).json({ success: false, error: { message: 'Collection not found' } });

    if (col.recipes.map(String).includes(req.params.recipeId)) {
      return res.status(409).json({ success: false, error: { message: 'Recipe already in collection' } });
    }

    col.recipes.push(req.params.recipeId);
    await col.save();
    return success(res, { data: { collection: col }, message: 'Recipe added' });
  } catch (err) { next(err); }
};

/** DELETE /collections/:id/recipes/:recipeId */
const removeRecipe = async (req, res, next) => {
  try {
    const col = await Collection.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { $pull: { recipes: req.params.recipeId } },
      { new: true }
    );
    if (!col) return res.status(404).json({ success: false, error: { message: 'Collection not found' } });
    return success(res, { data: { collection: col }, message: 'Recipe removed' });
  } catch (err) { next(err); }
};

/** POST /collections/:id/share — generate share token */
const generateShare = async (req, res, next) => {
  try {
    const col = await Collection.findOne({ _id: req.params.id, owner: req.user._id });
    if (!col) return res.status(404).json({ success: false, error: { message: 'Collection not found' } });
    col.generateShareToken();
    await col.save();
    return success(res, { data: { shareToken: col.shareToken, shareUrl: `/collections/shared/${col.shareToken}` }, message: 'Share link generated' });
  } catch (err) { next(err); }
};

module.exports = {
  getMyCollections, getCollection, getSharedCollection,
  createCollection, updateCollection, deleteCollection,
  addRecipe, removeRecipe, generateShare,
};

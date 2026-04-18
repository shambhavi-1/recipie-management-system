/**
 * Socket.io instance singleton.
 * Initialized by sockets/index.js, then imported by services that need to emit.
 */

let _io = null;

const setIo = (io) => { _io = io; };
const getIo = () => _io;

/**
 * Notify all admins that a new recipe is pending review.
 * @param {Object} recipe - populate with author
 */
const notifyAdminPending = async (recipe) => {
  if (!_io) return;
  
  const Recipe = require('../models/Recipe.model');
  const pendingCount = await Recipe.countDocuments({ status: 'pending' });
  
  _io.to('room:admin').emit('admin:recipe_pending', {
    recipeId:   recipe._id,
    title:      recipe.title,
    authorName: recipe.author?.displayName || 'Unknown',
    pendingCount                            // drives sidebar badge
  });
};

module.exports = { setIo, getIo, notifyAdminPending };

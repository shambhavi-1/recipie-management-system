const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const {
  getMyCollections, getCollection, getSharedCollection,
  createCollection, updateCollection, deleteCollection,
  addRecipe, removeRecipe, generateShare,
} = require('../controllers/collection.controller');

// Public — shareable link (no auth)
router.get('/shared/:token', getSharedCollection);

// All other routes require auth
router.use(protect);

router.get('/',                                getMyCollections);
router.post('/',                               createCollection);
router.get('/:id',                             getCollection);
router.patch('/:id',                           updateCollection);
router.delete('/:id',                          deleteCollection);
router.post('/:id/share',                      generateShare);
router.post('/:id/recipes/:recipeId',          addRecipe);
router.delete('/:id/recipes/:recipeId',        removeRecipe);

module.exports = router;

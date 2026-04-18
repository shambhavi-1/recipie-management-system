const router = require('express').Router();
const {
  getProfile, updateProfile, changePassword, getBookmarks,
  toggleBookmark, checkBookmark, deleteAccount, getPublicProfile, getPublicUserRecipes
} = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload');

// ── Public routes (no auth required) ──
router.get('/u/:username', getPublicProfile);
router.get('/u/:username/recipes', getPublicUserRecipes);

// ── Protected routes ──
router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', upload.single('avatar'), updateProfile);
router.put('/password', changePassword);
router.get('/bookmarks', getBookmarks);
router.get('/bookmarks/:recipeId/check', checkBookmark);
router.post('/bookmarks/:recipeId', toggleBookmark);
router.delete('/account', deleteAccount);

module.exports = router;

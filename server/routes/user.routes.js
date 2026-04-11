const router = require('express').Router();
const { getProfile, updateProfile, changePassword, getBookmarks, toggleBookmark, deleteAccount } = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload');

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', upload.single('avatar'), updateProfile);
router.put('/password', changePassword);
router.get('/bookmarks', getBookmarks);
router.post('/bookmarks/:recipeId', toggleBookmark);
router.delete('/account', deleteAccount);

module.exports = router;

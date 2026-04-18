const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const {
  followUser, unfollowUser, getFollowers, getFollowing, getFeed, checkFollow
} = require('../controllers/social.controller');

// ── Public routes (no auth required) ──
router.get('/followers/:userId', getFollowers);
router.get('/following/:userId', getFollowing);

// ── Protected routes ──
router.use(protect);
router.post('/follow/:userId',   followUser);
router.delete('/follow/:userId', unfollowUser);
router.get('/feed',              getFeed);
router.get('/check/:userId',     checkFollow);

module.exports = router;

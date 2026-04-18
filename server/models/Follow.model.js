const mongoose = require('mongoose');

const followSchema = new mongoose.Schema({
  follower: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  following: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: { type: Date, default: Date.now },
});

// One follow relationship per pair
followSchema.index({ follower: 1, following: 1 }, { unique: true });
// Fast lookup of all followers of a user
followSchema.index({ following: 1 });

// Post-save: increment followerCount / followingCount on User (denormalized)
followSchema.post('save', async function () {
  const User = mongoose.model('User');
  await Promise.all([
    User.findByIdAndUpdate(this.following, { $inc: { followerCount: 1 } }),
    User.findByIdAndUpdate(this.follower,  { $inc: { followingCount: 1 } }),
  ]);
});

// Post-remove: decrement counts
followSchema.post('findOneAndDelete', async function (doc) {
  if (!doc) return;
  const User = mongoose.model('User');
  await Promise.all([
    User.findByIdAndUpdate(doc.following, { $inc: { followerCount: -1 } }),
    User.findByIdAndUpdate(doc.follower,  { $inc: { followingCount: -1 } }),
  ]);
});

module.exports = mongoose.model('Follow', followSchema);

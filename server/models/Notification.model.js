const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: [
      // User notifications
      'recipe_approved',
      'recipe_rejected',
      'new_comment',
      'new_reply',
      'new_follower',
      'follower_posted',
      'sub_activated',
      'sub_expiring',
      // Admin notifications
      'new_recipe',
      'new_user',
      'flagged_comment',
      'recipe_deleted',
      'user_suspended',
      'user_activated',
    ],
    required: true,
  },
  message: { type: String, required: true },
  link:    { type: String },
  isRead:  { type: Boolean, default: false },
  actor:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
});

// Fast lookup: unread notifications for a user
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
// TTL: auto-delete after 60 days
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 5184000 });

module.exports = mongoose.model('Notification', notificationSchema);

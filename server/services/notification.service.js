const Notification = require('../models/Notification.model');
const redis = require('../config/redis');
const { getIo } = require('./socket.service');

/**
 * Create a notification, increment Redis unread counter, and push via Socket.io.
 *
 * @param {Object} opts
 * @param {string} opts.recipientId - User ObjectId (string or ObjectId)
 * @param {string} opts.type        - Notification type enum value
 * @param {string} opts.message     - Human-readable message
 * @param {string} [opts.link]      - Client-side route link
 * @param {string} [opts.actorId]   - User who triggered the event
 * @returns {Promise<Document>}
 */
const notify = async ({ recipientId, type, message, link, actorId }) => {
  const notification = await Notification.create({
    recipient: recipientId,
    type,
    message,
    link,
    actor: actorId || null,
  });

  // Increment Redis unread counter (best-effort)
  try {
    if (redis && redis.status === 'ready') {
      await redis.incr(`notif:count:${recipientId}`);
    }
  } catch { /* ignore */ }

  // Push real-time event via Socket.io (best-effort)
  try {
    const io = getIo();
    if (io) {
      io.to(`user:${recipientId}`).emit('notification:new', notification);
    }
  } catch { /* ignore */ }

  return notification;
};

/**
 * Get unread notification count from Redis (fast path).
 * Falls back to DB count if Redis is unavailable.
 *
 * @param {string} userId
 * @returns {Promise<number>}
 */
const getUnreadCount = async (userId) => {
  try {
    if (redis && redis.status === 'ready') {
      const count = await redis.get(`notif:count:${userId}`);
      if (count !== null) return parseInt(count, 10);
    }
  } catch { /* fall through */ }

  // DB fallback
  return Notification.countDocuments({ recipient: userId, isRead: false });
};

/**
 * Reset the Redis unread counter (call after markAllRead).
 * @param {string} userId
 */
const resetUnreadCount = async (userId) => {
  try {
    if (redis && redis.status === 'ready') {
      await redis.set(`notif:count:${userId}`, '0');
    }
  } catch { /* ignore */ }
};

module.exports = { notify, getUnreadCount, resetUnreadCount, notifyAdmins };

/**
 * Send a notification to ALL admin users.
 * @param {Object} opts - same shape as notify(), minus recipientId
 */
async function notifyAdmins({ type, message, link, actorId }) {
  const User = require('../models/User.model');
  const admins = await User.find({ role: 'admin' }).select('_id').lean();
  await Promise.all(
    admins.map((admin) =>
      notify({ recipientId: admin._id, type, message, link, actorId }).catch(() => {})
    )
  );
}

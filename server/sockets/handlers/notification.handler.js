const Notification = require('../../models/Notification.model');
const redis = require('../../config/redis');

/**
 * Handles notification-related socket events for a connected user.
 *
 * Events received:
 *   notification:mark_read    { notificationId }  → mark one as read
 *   notification:mark_all_read {}                  → mark all as read
 *   notification:get_count    {}                   → emit unread count back
 */
const notificationHandler = (io, socket) => {
  const userId = socket.user._id.toString();

  // ── Mark single notification as read ──
  socket.on('notification:mark_read', async ({ notificationId }) => {
    try {
      await Notification.findOneAndUpdate(
        { _id: notificationId, recipient: userId },
        { isRead: true }
      );
      // Decrement Redis counter
      if (redis && redis.status === 'ready') {
        await redis.decr(`notif:count:${userId}`);
      }
      socket.emit('notification:updated', { notificationId, isRead: true });
    } catch { /* ignore */ }
  });

  // ── Mark all as read ──
  socket.on('notification:mark_all_read', async () => {
    try {
      await Notification.updateMany({ recipient: userId, isRead: false }, { isRead: true });
      if (redis && redis.status === 'ready') {
        await redis.set(`notif:count:${userId}`, '0');
      }
      socket.emit('notification:all_read');
    } catch { /* ignore */ }
  });

  // ── Get unread count ──
  socket.on('notification:get_count', async () => {
    try {
      let count = 0;
      if (redis && redis.status === 'ready') {
        const cached = await redis.get(`notif:count:${userId}`);
        count = cached !== null ? parseInt(cached, 10)
          : await Notification.countDocuments({ recipient: userId, isRead: false });
      } else {
        count = await Notification.countDocuments({ recipient: userId, isRead: false });
      }
      socket.emit('notification:count', { count });
    } catch { /* ignore */ }
  });
};

module.exports = notificationHandler;

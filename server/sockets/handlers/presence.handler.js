const redis = require('../../config/redis');

const PRESENCE_TTL = 35; // seconds — refreshed by client ping

/**
 * Tracks user online/offline presence via Redis TTL keys.
 *
 * Events received:
 *   presence:ping  {} → refresh TTL (client should send every 30s)
 *
 * Events emitted:
 *   presence:online  { userId }
 *   presence:offline { userId }
 */
const presenceHandler = (io, socket) => {
  const userId = socket.user._id.toString();

  const setOnline = async () => {
    if (!redis || redis.status !== 'ready') return;
    await redis.setex(`presence:${userId}`, PRESENCE_TTL, '1');
    io.emit('presence:online', { userId });
  };

  const setOffline = async () => {
    if (!redis || redis.status !== 'ready') return;
    await redis.del(`presence:${userId}`);
    io.emit('presence:offline', { userId });
  };

  // Mark online on connect
  setOnline().catch(() => {});

  // Client sends a ping every ~30s to keep presence alive
  socket.on('presence:ping', () => {
    setOnline().catch(() => {});
  });

  // Check if a specific user is online
  socket.on('presence:check', async ({ targetUserId }, callback) => {
    try {
      if (!redis || redis.status !== 'ready') return callback({ online: false });
      const exists = await redis.exists(`presence:${targetUserId}`);
      callback({ online: exists === 1 });
    } catch {
      callback({ online: false });
    }
  });

  socket.on('disconnect', () => {
    setOffline().catch(() => {});
  });
};

module.exports = presenceHandler;

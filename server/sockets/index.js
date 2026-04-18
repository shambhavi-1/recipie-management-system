const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const Session = require('../models/Session.model');
const { setIo } = require('../services/socket.service');
const notificationHandler = require('./handlers/notification.handler');
const presenceHandler = require('./handlers/presence.handler');
const Rooms = require('./rooms');

/**
 * Initialize Socket.io server, attach auth middleware, register handlers.
 *
 * @param {import('http').Server} httpServer
 * @returns {import('socket.io').Server}
 */
const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map(s => s.trim()),
      credentials: true,
    },
    // Allow cookie transport
    cookie: true,
  });

  // Try to attach Redis adapter for horizontal scaling (optional)
  try {
    const { createAdapter } = require('@socket.io/redis-adapter');
    const redis = require('../config/redis');
    if (redis && redis.status === 'ready') {
      // Duplicate the connection for pub/sub
      const pubClient = redis.duplicate();
      const subClient = redis.duplicate();
      io.adapter(createAdapter(pubClient, subClient));
      console.log('✅ Socket.io Redis adapter attached');
    }
  } catch {
    console.warn('⚠️  Socket.io Redis adapter skipped — running in single-process mode');
  }

  // ── Socket Auth Middleware ──
  // Reads JWT from HTTP-only cookie, validates session, attaches socket.user
  io.use(async (socket, next) => {
    try {
      const cookieHeader = socket.handshake.headers.cookie || '';
      const jwtCookie = cookieHeader
        .split(';')
        .map((c) => c.trim())
        .find((c) => c.startsWith('jwt='));

      if (!jwtCookie) return next(new Error('Unauthorized'));

      const token = jwtCookie.split('=')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const session = await Session.findOne({ token, isValid: true });
      if (!session) return next(new Error('Session expired'));

      const user = await User.findById(decoded.id).select('-password');
      if (!user || user.status === 'suspended') return next(new Error('Unauthorized'));

      socket.user = user;
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  // ── Connection ──
  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();

    // Join personal room
    socket.join(Rooms.user(userId));

    // Admins join admin broadcast room
    if (socket.user.role === 'admin') {
      socket.join(Rooms.admin());
    }

    // Register feature handlers
    notificationHandler(io, socket);
    presenceHandler(io, socket);

    socket.on('disconnect', () => {
      // Presence cleanup handled inside presenceHandler
    });
  });

  // Store io instance in singleton for use by services
  setIo(io);

  return io;
};

module.exports = { initSocket };

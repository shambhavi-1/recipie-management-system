const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const Session = require('../models/Session.model');
const redis = require('../config/redis');

/**
 * Protect routes — verify JWT from HTTP-only cookie.
 * Uses Redis fast-check for session validity to avoid a DB hit on every request.
 */
const protect = async (req, res, next) => {
  try {
    const traceId = Math.random().toString(36).substring(7);
    const cookies = req.cookies || {};
    const cookieNames = Object.keys(cookies);
    const token = cookies.jwt;

    if (!token) {
      console.warn(`[AuthDebug][${traceId}] 🔐 401 Rejected: Missing JWT cookie for path ${req.path}`);
      console.warn(`[AuthDebug][${traceId}] 🍪 Received cookies: [${cookieNames.join(', ')}]`);
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Not authenticated. Please log in.' },
      });
    }

    // Verify token signature + expiry
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log(`[AuthDebug][${traceId}] ✅ Token Verified for UserID: ${decoded.id} (Path: ${req.path})`);
    } catch (err) {
      console.error(`[AuthDebug][${traceId}] 🚫 401 Rejected: Token Verification Failed for path ${req.path}. Error: ${err.message}`);
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_TOKEN', message: 'Invalid or expired token.' },
      });
    }

    // ── Redis fast-check ──
    // Key: session:<userId> → 'valid' | 'invalid'
    let sessionValid = null;
    if (redis && redis.status === 'ready') {
      const cached = await redis.get(`session:${decoded.id}`);
      if (cached === 'invalid') {
        return res.status(401).json({
          success: false,
          error: { code: 'SESSION_EXPIRED', message: 'Session expired. Please log in again.' },
        });
      }
      if (cached === 'valid') sessionValid = true;
    }

    // ── DB lookup (only when Redis missed or unavailable) ──
    if (!sessionValid) {
      const session = await Session.findOne({ token, isValid: true });
      if (!session) {
        // Cache the invalid state for 60s to avoid repeated DB hits
        if (redis && redis.status === 'ready') {
          await redis.set(`session:${decoded.id}`, 'invalid', 'EX', 60);
        }
        return res.status(401).json({
          success: false,
          error: { code: 'SESSION_EXPIRED', message: 'Session expired. Please log in again.' },
        });
      }
      // Cache valid state for 1 hour
      if (redis && redis.status === 'ready') {
        await redis.set(`session:${decoded.id}`, 'valid', 'EX', 3600);
      }
    }

    // Attach user to request
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        error: { code: 'USER_NOT_FOUND', message: 'User no longer exists.' },
      });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        error: { code: 'ACCOUNT_SUSPENDED', message: 'Your account has been suspended.' },
      });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Optional auth — doesn't block, just attaches user if token is valid.
 */
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const session = await Session.findOne({ token, isValid: true });
      if (session) {
        req.user = await User.findById(decoded.id).select('-password');
      }
    }
  } catch {
    // Silently continue without auth
  }
  next();
};

module.exports = { protect, optionalAuth };

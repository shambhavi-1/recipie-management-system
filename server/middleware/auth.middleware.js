const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const Session = require('../models/Session.model');

/**
 * Protect routes — verify JWT from HTTP-only cookie
 */
const protect = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;

    if (!token) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Not authenticated. Please log in.' },
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check session in DB
    const session = await Session.findOne({ token, isValid: true });
    if (!session) {
      return res.status(401).json({
        success: false,
        error: { code: 'SESSION_EXPIRED', message: 'Session expired. Please log in again.' },
      });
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
    req.sessionDoc = session;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_TOKEN', message: 'Invalid or expired token.' },
      });
    }
    next(error);
  }
};

/**
 * Optional auth — doesn't block, just attaches user if available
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

const User = require('../models/User.model');
const Session = require('../models/Session.model');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateToken');
const { COOKIE_OPTIONS } = require('../config/constants');

class AuthService {
  /**
   * Register a new user
   */
  static async register({ displayName, email, password }) {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      const err = new Error('Email already registered');
      err.statusCode = 409;
      err.code = 'DUPLICATE_EMAIL';
      throw err;
    }

    const user = await User.create({ displayName, email, password });

    // Notify admins about new registration (fire-and-forget)
    const { notifyAdmins } = require('./notification.service');
    notifyAdmins({
      type: 'new_user',
      message: `👤 New user registered: ${displayName} (${email})`,
      link: '/admin/users',
    }).catch(() => {});

    return user;
  }

  /**
   * Login user — validate credentials, create session, return token
   */
  static async login({ email, password, userAgent, ip }) {
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      const err = new Error('Invalid email or password');
      err.statusCode = 401;
      err.code = 'INVALID_CREDENTIALS';
      throw err;
    }

    if (user.status === 'suspended') {
      const err = new Error('Your account has been suspended');
      err.statusCode = 403;
      err.code = 'ACCOUNT_SUSPENDED';
      throw err;
    }

    const isMatch = await user.matchPassword(password);
    console.log(`[AuthService] Password match for ${email}: ${isMatch}`);
    
    if (!isMatch) {
      const err = new Error('Invalid email or password');
      err.statusCode = 401;
      err.code = 'INVALID_CREDENTIALS';
      throw err;
    }

    const token = generateAccessToken(user._id);

    // Create session in DB
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await Session.create({
      user: user._id,
      token,
      userAgent,
      ip,
      expiresAt,
    });

    return { user, token };
  }

  /**
   * Logout — invalidate session
   */
  static async logout(token) {
    await Session.findOneAndUpdate({ token }, { isValid: false });
  }

  /**
   * Invalidate all sessions for a user
   */
  static async logoutAll(userId) {
    await Session.updateMany({ user: userId, isValid: true }, { isValid: false });
  }

  /**
   * Get cookie options
   */
  static getCookieOptions() {
    return { ...COOKIE_OPTIONS };
  }
}

module.exports = AuthService;

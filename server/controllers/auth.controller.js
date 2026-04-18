const AuthService = require('../services/auth.service');
const { success, created, error } = require('../utils/apiResponse');

/**
 * @route   POST /api/v1/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { displayName, email, password } = req.body;
    const user = await AuthService.register({ displayName, email, password });

    const { token } = await AuthService.login({
      email,
      password,
      userAgent: req.headers['user-agent'] || '',
      ip: req.ip,
    });

    res.cookie('jwt', token, AuthService.getCookieOptions());

    return created(res, {
      data: { user },
      message: 'Registration successful',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   POST /api/v1/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await AuthService.login({
      email,
      password,
      userAgent: req.headers['user-agent'] || '',
      ip: req.ip,
    });

    res.cookie('jwt', token, AuthService.getCookieOptions());

    return success(res, {
      data: { user },
      message: 'Login successful',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   POST /api/v1/auth/logout
 */
const logout = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;
    if (token) {
      await AuthService.logout(token);
    }
    res.clearCookie('jwt');
    return success(res, { message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   GET /api/v1/auth/me
 */
const getMe = async (req, res, next) => {
  try {
    return success(res, {
      data: { user: req.user || null },
      message: req.user ? 'User retrieved' : 'Guest session',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   POST /api/v1/auth/refresh
 */
const refresh = async (req, res, next) => {
  try {
    // For simplicity, re-issue a new token if current session is valid
    const { generateAccessToken } = require('../utils/generateToken');
    const Session = require('../models/Session.model');

    const oldToken = req.cookies.jwt;
    const session = await Session.findOne({ token: oldToken, isValid: true });

    if (!session) {
      return error(res, { statusCode: 401, code: 'SESSION_EXPIRED', message: 'Session expired' });
    }

    const newToken = generateAccessToken(req.user._id);

    // Invalidate old, create new
    session.isValid = false;
    await session.save();

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await Session.create({
      user: req.user._id,
      token: newToken,
      userAgent: req.headers['user-agent'] || '',
      ip: req.ip,
      expiresAt,
    });

    res.cookie('jwt', newToken, AuthService.getCookieOptions());

    return success(res, { message: 'Token refreshed' });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, logout, getMe, refresh };

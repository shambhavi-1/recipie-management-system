module.exports = {
  ROLES: {
    USER: 'user',
    ADMIN: 'admin',
  },
  USER_STATUS: {
    ACTIVE: 'active',
    SUSPENDED: 'suspended',
  },
  RECIPE_STATUS: {
    DRAFT: 'draft',
    PENDING: 'pending',
    PUBLISHED: 'published',
    REJECTED: 'rejected',
    DELETED: 'deleted',
  },
  DIFFICULTY: {
    EASY: 'easy',
    MEDIUM: 'medium',
    HARD: 'hard',
  },
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 12,
    MAX_LIMIT: 50,
  },
  RATE_LIMIT: {
    AUTH_WINDOW_MS: 15 * 60 * 1000,  // 15 minutes
    AUTH_MAX: 5,
    GENERAL_WINDOW_MS: 60 * 1000,    // 1 minute
    GENERAL_MAX: 100,
  },
  COOKIE_OPTIONS: {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  },
  UPLOAD: {
    MAX_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
  },
};

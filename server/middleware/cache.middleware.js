const redis = require('../config/redis');

/**
 * Redis GET-only response cache middleware.
 *
 * Usage: router.get('/path', cache(300), controller)
 *        → Caches the JSON response for `ttl` seconds.
 *
 * @param {number} ttl - Cache TTL in seconds
 */
const cache = (ttl = 60) => async (req, res, next) => {
  // Only cache GET requests
  if (req.method !== 'GET') return next();

  // Skip if Redis is not available
  if (!redis || redis.status !== 'ready') return next();

  const key = `cache:${req.originalUrl}`;

  try {
    const hit = await redis.get(key);
    if (hit) {
      return res.json(JSON.parse(hit));
    }

    // Intercept res.json to store response in cache
    const originalJson = res.json.bind(res);
    res.json = (data) => {
      // Only cache successful responses
      if (res.statusCode >= 200 && res.statusCode < 300) {
        redis.setex(key, ttl, JSON.stringify(data)).catch(() => {});
      }
      return originalJson(data);
    };

    next();
  } catch {
    // Never let cache errors break the request
    next();
  }
};

/**
 * Invalidate one or more cache keys.
 * Call this in mutation controllers after writing to DB.
 *
 * @param {...string} keys - Full cache key strings (e.g. `cache:/api/v1/recipes`)
 */
const invalidateCache = async (...keys) => {
  if (!redis || redis.status !== 'ready') return;
  try {
    await redis.del(...keys);
  } catch {
    // Silently ignore
  }
};

module.exports = { cache, invalidateCache };

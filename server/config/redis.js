const Redis = require('ioredis');

let redis;

const getRedis = () => {
  if (!redis) {
    const url = process.env.REDIS_URL || 'redis://localhost:6379';

    redis = new Redis(url, {
      // Retry with increasing delay; stop after 3 attempts to avoid blocking startup
      retryStrategy: (times) => {
        if (times >= 3) return null; // stop retrying
        return Math.min(times * 200, 1000);
      },
      lazyConnect: true, // don't auto-connect on require()
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
    });

    redis.on('connect', () => console.log('✅ Redis connected'));
    redis.on('error', (err) => {
      // Log but don't crash — Redis is optional in development
      console.warn('⚠️  Redis unavailable:', err.message);
    });

    redis.connect().catch(() => {
      console.warn('⚠️  Redis connection failed — caching and rate-limit features will be degraded');
    });
  }
  return redis;
};

module.exports = getRedis();

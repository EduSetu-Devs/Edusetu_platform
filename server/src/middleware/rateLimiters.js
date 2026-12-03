const rateLimit = require('express-rate-limit');
const { getClient: getRedisClient } = require('../services/redisClient');

let RedisStore = null;
try {
  RedisStore = require('rate-limit-redis').RedisStore;
} catch {
  RedisStore = null;
}

/**
 * Dependency-inverted rate-limit store builder.
 * Uses Redis when configured and falls back to in-memory storage.
 */
const buildRateLimitStore = (prefix) => {
  const client = getRedisClient();
  if (!client || !RedisStore) return undefined;
  return new RedisStore({
    sendCommand: (...args) => client.call(...args),
    prefix: `rl:${prefix}:`
  });
};

/**
 * Open/Closed factory for consistent Express rate limiters across routes.
 */
const createRateLimiter = ({
  windowMs = 15 * 60 * 1000,
  max = 100,
  prefix,
  message = 'Too many requests, please try again later',
  extraPayload = true
} = {}) => rateLimit({
  windowMs,
  max,
  standardHeaders: true,
  legacyHeaders: false,
  ...(prefix ? { store: buildRateLimitStore(prefix) } : {}),
  validate: { xForwardedForHeader: false },
  message: extraPayload
    ? {
        success: false,
        message,
        timestamp: new Date().toISOString()
      }
    : {
        success: false,
        message
      }
});

const apiLimiter = createRateLimiter({
  max: 3000,
  prefix: 'api',
  message: 'Too many requests from this IP, please try again after 15 minutes'
});

const authLimiter = createRateLimiter({
  max: 100,
  prefix: 'auth',
  message: 'Too many authentication attempts from this IP, please try again later'
});

const otpLimiter = createRateLimiter({
  max: 10,
  prefix: 'otp',
  message: 'Too many OTP requests from this IP, please try again after 15 minutes'
});

const adminLimiter = createRateLimiter({
  max: 10,
  prefix: 'admin',
  message: 'Too many admin verification attempts from this IP, please try again later'
});

const createAiLimiter = (max = 60) => createRateLimiter({
  max,
  message: 'AI service is temporarily busy. Please try again.',
  extraPayload: false
});

module.exports = {
  buildRateLimitStore,
  createRateLimiter,
  createAiLimiter,
  apiLimiter,
  authLimiter,
  otpLimiter,
  adminLimiter
};

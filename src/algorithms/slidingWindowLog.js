// Sliding Window Log Algorithm Implementation
const redisClient = require('../utils/redisClient');

async function slidingWindowLog(identifier, limit, windowSeconds) {
    const now = Date.now();
    const windowStart = now - windowSeconds * 1000;
    const key = `rate_limit:sliding_window_log:${identifier}`;

    // Remove timestamps outside the window
    await redisClient.zremrangebyscore(key, 0, windowStart);

    // Count the number of requests in the current window
    const requestCount = await redisClient.zcard(key);

    if (requestCount >= limit) {
        return { allowed: false, remaining: 0, reset: windowStart + windowSeconds * 1000 };
    }

    // Add the current request timestamp
    await redisClient.zadd(key, now, now);

    // Set expiration for the key
    await redisClient.expire(key, windowSeconds);

    return { allowed: true, remaining: limit - requestCount - 1, reset: windowStart + windowSeconds * 1000 };
}

module.exports = slidingWindowLog;
// Leaky Bucket Algorithm Implementation
const redisClient = require('../utils/redisClient');

async function leakyBucket(identifier, bucketCapacity, refillRatePerSecond) {
    const now = Date.now();
    const key = `rate_limit:leaky_bucket:${identifier}`;

    // Get the current bucket state
    const bucket = await redisClient.hgetall(key);
    const lastRefill = bucket.lastRefill ? parseInt(bucket.lastRefill) : now;
    const tokens = bucket.tokens ? parseInt(bucket.tokens) : bucketCapacity;

    // Calculate the new token count based on the time elapsed
    const elapsedTime = (now - lastRefill) / 1000;
    const newTokens = Math.min(bucketCapacity, tokens + Math.floor(elapsedTime * refillRatePerSecond));

    if (newTokens <= 0) {
        return { allowed: false, remaining: 0, reset: lastRefill + (1 / refillRatePerSecond) * 1000 };
    }

    // Update the bucket state
    await redisClient.hmset(key, {
        tokens: newTokens - 1,
        lastRefill: now,
    });

    // Set expiration for the key
    await redisClient.expire(key, Math.ceil(bucketCapacity / refillRatePerSecond));

    return { allowed: true, remaining: newTokens - 1, reset: now + (1 / refillRatePerSecond) * 1000 };
}

module.exports = leakyBucket;
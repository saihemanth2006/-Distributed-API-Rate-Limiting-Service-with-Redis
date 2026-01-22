// Unit tests for rate limiting algorithms
const slidingWindowLog = require('../../src/algorithms/slidingWindowLog');
const leakyBucket = require('../../src/algorithms/leakyBucket');
const redisClient = require('../../src/utils/redisClient');

beforeAll(async () => {
    await redisClient.flushall(); // Clear Redis before tests
});

afterAll(async () => {
    await redisClient.quit(); // Close Redis connection after tests
});

describe('Sliding Window Log Algorithm', () => {
    test('should allow requests within the limit', async () => {
        const identifier = 'test-user';
        const limit = 5;
        const windowSeconds = 10;

        for (let i = 0; i < limit; i++) {
            const result = await slidingWindowLog(identifier, limit, windowSeconds);
            expect(result.allowed).toBe(true);
            expect(result.remaining).toBe(limit - i - 1);
        }

        const result = await slidingWindowLog(identifier, limit, windowSeconds);
        expect(result.allowed).toBe(false);
        expect(result.remaining).toBe(0);
    });
});

describe('Leaky Bucket Algorithm', () => {
    test('should allow requests within bucket capacity', async () => {
        const identifier = 'test-user';
        const bucketCapacity = 5;
        const refillRatePerSecond = 1;

        for (let i = 0; i < bucketCapacity; i++) {
            const result = await leakyBucket(identifier, bucketCapacity, refillRatePerSecond);
            expect(result.allowed).toBe(true);
            expect(result.remaining).toBe(bucketCapacity - i - 1);
        }

        const result = await leakyBucket(identifier, bucketCapacity, refillRatePerSecond);
        expect(result.allowed).toBe(false);
        expect(result.remaining).toBe(0);
    });
});
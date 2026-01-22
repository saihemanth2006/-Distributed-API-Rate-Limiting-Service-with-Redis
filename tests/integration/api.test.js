// Integration tests for the rate limiter API
const request = require('supertest');
const app = require('../../src/main');
const redisClient = require('../../src/utils/redisClient');

beforeAll(async () => {
    await redisClient.flushall(); // Clear Redis before tests
});

afterAll(async () => {
    await redisClient.quit(); // Close Redis connection after tests
});

describe('POST /api/limit', () => {
    test('should allow requests within the limit for sliding_window_log', async () => {
        const payload = {
            identifier: 'test-user',
            algorithm: 'sliding_window_log',
            limit: 5,
            window_seconds: 10,
        };

        for (let i = 0; i < payload.limit; i++) {
            const res = await request(app).post('/api/limit').send(payload);
            expect(res.status).toBe(200);
            expect(res.headers['x-ratelimit-limit']).toBe(String(payload.limit));
            expect(res.headers['x-ratelimit-remaining']).toBe(String(payload.limit - i - 1));
        }

        const res = await request(app).post('/api/limit').send(payload);
        expect(res.status).toBe(429);
        expect(res.headers['x-ratelimit-remaining']).toBe('0');
    });

    test('should allow requests within the limit for leaky_bucket', async () => {
        const payload = {
            identifier: 'test-user',
            algorithm: 'leaky_bucket',
            bucket_capacity: 5,
            refill_rate_per_second: 1,
        };

        for (let i = 0; i < payload.bucket_capacity; i++) {
            const res = await request(app).post('/api/limit').send(payload);
            expect(res.status).toBe(200);
            expect(res.headers['x-ratelimit-limit']).toBe(String(payload.bucket_capacity));
            expect(res.headers['x-ratelimit-remaining']).toBe(String(payload.bucket_capacity - i - 1));
        }

        const res = await request(app).post('/api/limit').send(payload);
        expect(res.status).toBe(429);
        expect(res.headers['x-ratelimit-remaining']).toBe('0');
    });
});
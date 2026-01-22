// Rate Limit Handler
const slidingWindowLog = require('../algorithms/slidingWindowLog');
const leakyBucket = require('../algorithms/leakyBucket');

async function rateLimitHandler(req, res) {
    const { identifier, algorithm, limit, window_seconds, bucket_capacity, refill_rate_per_second } = req.body;

    // Validate input
    if (!identifier || !algorithm || !limit || (algorithm === 'sliding_window_log' && !window_seconds) || (algorithm === 'leaky_bucket' && (!bucket_capacity || !refill_rate_per_second))) {
        return res.status(400).send({ error: 'Invalid input parameters' });
    }

    try {
        let result;

        if (algorithm === 'sliding_window_log') {
            result = await slidingWindowLog(identifier, limit, window_seconds);
        } else if (algorithm === 'leaky_bucket') {
            result = await leakyBucket(identifier, bucket_capacity, refill_rate_per_second);
        } else {
            return res.status(400).send({ error: 'Invalid algorithm specified' });
        }

        const { allowed, remaining, reset } = result;

        res.set({
            'X-RateLimit-Limit': limit,
            'X-RateLimit-Remaining': remaining,
            'X-RateLimit-Reset': new Date(reset).toISOString(),
        });

        if (allowed) {
            return res.status(200).send({ message: 'Request allowed' });
        } else {
            return res.status(429).send({ error: 'Too Many Requests' });
        }
    } catch (error) {
        console.error('Error in rate limit handler:', error);
        return res.status(500).send({ error: 'Internal Server Error' });
    }
}

module.exports = rateLimitHandler;
// Client script to test the rate limiter service
const axios = require('axios');

const testRateLimiter = async () => {
    const url = 'http://localhost:8080/api/limit';
    const payload = {
        identifier: 'test-client',
        algorithm: 'sliding_window_log',
        limit: 5,
        window_seconds: 10,
    };

    for (let i = 0; i < 10; i++) {
        try {
            const response = await axios.post(url, payload);
            console.log(`Request ${i + 1}: Allowed, Remaining: ${response.headers['x-ratelimit-remaining']}`);
        } catch (error) {
            if (error.response && error.response.status === 429) {
                console.log(`Request ${i + 1}: Denied, Too Many Requests`);
            } else {
                console.error(`Request ${i + 1}: Error`, error.message);
            }
        }
    }
};

testRateLimiter();
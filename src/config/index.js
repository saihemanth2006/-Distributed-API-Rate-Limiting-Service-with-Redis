// Configuration for the rate limiter service
require('dotenv').config();

const config = {
    redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
    },
    server: {
        port: process.env.PORT || 8080,
    },
};

module.exports = config;
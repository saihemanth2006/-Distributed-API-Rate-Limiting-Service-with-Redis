// Redis Client Wrapper
const Redis = require('ioredis');
const config = require('../config');

const redisClient = new Redis({
    host: config.redis.host,
    port: config.redis.port,
});

redisClient.on('error', (err) => {
    console.error('Redis connection error:', err);
});

module.exports = redisClient;
// Entry point for the rate limiter service
const express = require('express');
const rateLimitHandler = require('./handlers/rateLimitHandler');
const app = express();
const port = process.env.PORT || 8080;

// Middleware to parse JSON requests
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).send({ status: 'OK' });
});

// Rate limiting endpoint
app.post('/api/limit', rateLimitHandler);

// Start the server
app.listen(port, () => {
    console.log(`Rate Limiter Service is running on port ${port}`);
});
# Distributed API Rate Limiting Service

## Overview
This project implements a distributed API Rate Limiting Service to protect backend APIs from abuse, excessive requests, and DDoS attacks. The service supports two rate limiting algorithms: Sliding Window Log and Leaky Bucket, and uses Redis for distributed state management.

## Features
- **Sliding Window Log Algorithm**: Tracks requests within a time window and enforces rate limits.
- **Leaky Bucket Algorithm**: Processes requests at a steady rate and buffers excess requests.
- **Distributed State Management**: Uses Redis to maintain consistent state across multiple service instances.
- **API Endpoint**: A single endpoint (`POST /api/limit`) for rate limiting decisions.
- **Error Handling**: Handles Redis connection failures gracefully.
- **Dockerized**: Includes a `docker-compose.yml` file for easy setup.

## Project Structure
```
rate-limiter-service/
├── src/
│   ├── main.js
│   ├── config/
│   │   └── index.js
│   ├── algorithms/
│   │   ├── slidingWindowLog.js
│   │   └── leakyBucket.js
│   ├── handlers/
│   │   └── rateLimitHandler.js
│   └── utils/
│       └── redisClient.js
├── tests/
│   ├── unit/
│   │   ├── algorithms.test.js
│   │   └── redisClient.test.js
│   └── integration/
│       └── api.test.js
├── client-script/
│   └── test_client.js
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── README.md
└── package.json
```

## API Endpoint
### `POST /api/limit`
#### Request Body (JSON):
```json
{
  "identifier": "unique_client_id_or_ip",
  "algorithm": "sliding_window_log", // or "leaky_bucket"
  "limit": 10, // Max requests for sliding_window_log
  "window_seconds": 60, // Window duration for sliding_window_log
  "bucket_capacity": 10, // Max bucket size for leaky_bucket
  "refill_rate_per_second": 1 // Tokens per second for leaky_bucket
}
```

#### Responses:
- **200 OK**: Request allowed. Includes `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` headers.
- **429 Too Many Requests**: Request denied. Includes `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` headers.
- **400 Bad Request**: Invalid input parameters.
- **500 Internal Server Error**: Service error (e.g., Redis unavailability).

## Setup
1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd rate-limiter-service
   ```

2. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

3. Start the service using Docker Compose:
   ```bash
   docker-compose up --build
   ```

4. The service will be available at `http://localhost:8080`.

## Testing
1. Run unit tests:
   ```bash
   npm test
   ```

2. Use the client script to test the rate limiting functionality:
   ```bash
   node client-script/test_client.js
   ```

## Dependencies
- Node.js
- Express.js
- Redis
- ioredis
- Jest (for testing)

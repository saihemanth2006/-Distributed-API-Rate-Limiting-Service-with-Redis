# Dockerfile for Rate Limiter Service
FROM node:18-slim

# Set working directory
WORKDIR /usr/src/app

# Copy package.json and install dependencies
COPY package.json ./
RUN npm install

# Copy application code
COPY . .

# Expose the application port
EXPOSE 8080

# Start the application
CMD ["node", "src/main.js"]
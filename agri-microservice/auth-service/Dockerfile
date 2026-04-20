# Auth Service Dockerfile
FROM node:18-alpine

WORKDIR /app

# Install dependencies first (leverage caching)
COPY package*.json ./
RUN npm install --only=production

# Copy source
COPY . .

EXPOSE 4000

CMD ["node", "server.js"]

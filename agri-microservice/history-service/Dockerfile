# History Service Dockerfile
FROM node:18-alpine

WORKDIR /app

# Install dependencies first (leverage caching)
COPY package*.json ./
RUN npm install --only=production

# Copy source
COPY . .

EXPOSE 8003

CMD ["npm", "start"]

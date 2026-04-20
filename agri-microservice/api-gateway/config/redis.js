import Redis from 'ioredis';

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  db: process.env.REDIS_DB || 0,
  password: process.env.REDIS_PASSWORD || undefined,
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
  enableOfflineQueue: true,
});

redis.on('connect', () => {
  console.log('✓ Redis Connected');
});

redis.on('error', (err) => {
  console.error('✗ Redis Error:', err.message);
});

export default redis;

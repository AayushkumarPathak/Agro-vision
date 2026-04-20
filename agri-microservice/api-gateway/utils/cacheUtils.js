import redis from '../config/redis.js';

export const saveToCacheAsync = async (cacheKey, data, expirySeconds = 3600) => {
  try {
    await redis.setex(cacheKey, expirySeconds, JSON.stringify(data));
    console.log(`✓ Cached result with key: ${cacheKey} (expires in ${expirySeconds}s)`);
  } catch (error) {
    console.error('Error saving to cache:', error);
  }
};

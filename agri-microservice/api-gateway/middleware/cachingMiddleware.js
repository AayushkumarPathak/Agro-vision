import crypto from 'crypto';
import redis from '../config/redis.js';

const generateHash = (data) => {
  return crypto.createHash('md5').update(JSON.stringify(data)).digest('hex');
};

const cachingMiddleware = async (req, res, next) => {
  if (req.method !== 'POST' || !req.path.includes('/recommend')) {
    return next();
  }

  try {
    const dataHash = generateHash(req.body);
    const cacheKey = `cache:recommend:${dataHash}`;

    const cachedData = await redis.get(cacheKey);

    if (cachedData) {
      console.log(`✓ Cache HIT for key: ${cacheKey}`);
      return res.status(200).json({
        success: true,
        message: 'Response from cache (instant result)',
        data: JSON.parse(cachedData),
        cached: true,
        latency: '<1ms',
      });
    }

    console.log(`✗ Cache MISS for key: ${cacheKey}`);

    req.cacheKey = cacheKey;
    req.dataHash = dataHash;

    next();
  } catch (error) {
    console.error('Caching middleware error:', error);
    next();
  }
};

export default cachingMiddleware;

import { verifyToken } from '../utils/tokenUtils.js';

/**
 * Authentication middleware
 * Verifies Paseto token from Authorization header (Bearer <token>)
 */
export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided or invalid format. Use Bearer <token>',
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    const { valid, decoded, error } = await verifyToken(token);

    if (!valid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token',
        error,
      });
    }

    // Attach user info to request
    req.user = {
      userId: decoded.userId,
    };

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error verifying token',
      error: error.message,
    });
  }
};

/**
 * Optional authentication middleware
 * Attempts to verify token, but doesn't fail if missing or invalid
 * Useful for public endpoints that optionally show user-specific content
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No token provided, continue without user info
      req.user = null;
      return next();
    }

    const token = authHeader.substring(7);
    const { valid, decoded } = await verifyToken(token);

    if (valid) {
      req.user = {
        userId: decoded.userId,
      };
    } else {
      // Token invalid, continue without user info
      req.user = null;
    }

    next();
  } catch (error) {
    console.error('Optional auth middleware error:', error);
    // Continue without user info even if there's an error
    req.user = null;
    next();
  }
};

/**
 * Admin authentication middleware
 * Verifies token (can be extended with role checks)
 */
export const requireAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided',
      });
    }

    const token = authHeader.substring(7);
    const { valid, decoded, error } = await verifyToken(token);

    if (!valid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token',
        error,
      });
    }

    req.user = {
      userId: decoded.userId,
    };

    next();
  } catch (error) {
    console.error('Admin auth middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error verifying token',
      error: error.message,
    });
  }
};

import { 
  generatePasetoToken, 
  verifyPasetoToken 
} from './tokenUtils-paseto.js';

/**
 * Generate Paseto token
 * @param {string} userId - The user ID to encode in the token
 * @returns {Promise<string>} - The generated Paseto token
 */
export const generateToken = async (userId) => {
  try {
    return await generatePasetoToken(userId);
  } catch (error) {
    console.error('Error generating token:', error);
    throw error;
  }
};

/**
 * Verify Paseto token
 * @param {string} token - The Paseto token to verify
 * @returns {Promise<{valid: boolean, decoded?: object, error?: string}>}
 */
export const verifyToken = async (token) => {
  try {
    return await verifyPasetoToken(token);
  } catch (error) {
    console.error('Error verifying token:', error);
    throw error;
  }
};

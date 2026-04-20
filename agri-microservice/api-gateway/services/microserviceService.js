import axios from 'axios';

const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:4000';
const CROP_RECOMMENDATION_URL = process.env.CROP_RECOMMENDATION_URL || 'http://localhost:8001';
const HISTORY_SERVICE_URL = process.env.HISTORY_SERVICE_URL || 'http://localhost:8003';
const DISEASE_DETECTION_URL = process.env.DISEASE_DETECTION_URL || 'http://localhost:8002';
const KRISHIBOT_URL = process.env.KRISHIBOT_URL || 'http://localhost:8000';

// Forward to Auth Service - Register
export const registerUser = async (userData) => {
  try {
    const response = await axios.post(`${AUTH_SERVICE_URL}/auth/register`, userData, {
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Forward to Auth Service - Login
export const loginUser = async (credentials) => {
  try {
    const response = await axios.post(`${AUTH_SERVICE_URL}/auth/login`, credentials, {
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Forward to Auth Service - Verify Token
export const verifyUserToken = async (token) => {
  try {
    const response = await axios.post(`${AUTH_SERVICE_URL}/auth/verify`, {}, {
      timeout: 10000,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Forward to Crop Recommendation Service
export const forwardCropRecommendation = async (data) => {
  try {
    const response = await axios.post(`${CROP_RECOMMENDATION_URL}/recommend`, data, {
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Forward to Disease Detection Service
export const forwardDiseaseDetection = async (formData, headers) => {
  try {
    const response = await axios.post(`${DISEASE_DETECTION_URL}/predict`, formData, {
      timeout: 60000,
      headers,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Check service health
export const checkServiceHealth = async () => {
  try {
    const cropStatus = await axios.get(`${CROP_RECOMMENDATION_URL}/`, { timeout: 5000 }).catch(() => null);
    const diseaseStatus = await axios.get(`${DISEASE_DETECTION_URL}/`, { timeout: 5000 }).catch(() => null);

    return {
      cropRecommendation: cropStatus ? 'UP' : 'DOWN',
      diseaseDetection: diseaseStatus ? 'UP' : 'DOWN',
    };
  } catch (error) {
    throw error;
  }
};

// Get History from History Service
export const getHistory = async (userId) => {
  try {
    const response = await axios.get(`${HISTORY_SERVICE_URL}/history/${userId}`, {
      timeout: 10000,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Forward to KrishiBot Service
export const forwardChatbotQuery = async (query) => {
  try {
    const response = await axios.post(`${KRISHIBOT_URL}/api/ask-text?query=${encodeURIComponent(query)}`, {}, {
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};


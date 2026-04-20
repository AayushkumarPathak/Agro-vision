# 🌾 Agro Vision API Documentation
## Complete Frontend Integration Guide

### 📍 Base URL
**Development:** `http://localhost:5000`  
**Production:** `https://api.yourdomain.com`

> ⚠️ **Important:** Your frontend should ONLY communicate with port 5000. All other microservices are internal.

---

## 📋 Table of Contents
1. [Authentication Routes](#authentication-routes) (Public)
   - [Register User](#1-register-user)
   - [Login User](#2-login-user)
   - [Verify Token](#3-verify-token)
2. [Protected Routes](#protected-routes) (Requires JWT)
   - [Crop Recommendation](#4-crop-recommendation)
   - [Disease Detection](#5-disease-detection)
   - [Get User History](#6-get-user-history)
   - [Health Check](#7-health-check)
3. [Public Health Routes](#public-health-routes)
4. [Error Responses](#error-responses)
5. [Implementation Examples](#implementation-examples)

---

# Authentication Routes

### 1. Register User
**Endpoint:** `POST /api/auth/register`  
**Authentication:** Not required (Public)  
**Content-Type:** `application/json`

**Request Body:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "65f3a1b2c4d5e6f7g8h9i0j1",
      "username": "john_doe",
      "email": "john@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Email already exists"
}
```

---

### 2. Login User
**Endpoint:** `POST /api/auth/login`  
**Authentication:** Not required (Public)  
**Content-Type:** `application/json`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123!"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "65f3a1b2c4d5e6f7g8h9i0j1",
      "username": "john_doe",
      "email": "john@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

---

### 3. Verify Token
**Endpoint:** `POST /api/auth/verify`  
**Authentication:** Required  
**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:** Empty `{}`

**Success Response (200):**
```json
{
  "success": true,
  "message": "Token is valid",
  "data": {
    "user": {
      "userId": "65f3a1b2c4d5e6f7g8h9i0j1",
      "email": "john@example.com"
    }
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Invalid token"
}
```

---

## Protected Endpoints
All endpoints below require JWT authentication.

**Required Header:**
```
Authorization: Bearer <your-jwt-token>
```

---

### 4. Crop Recommendation
**Endpoint:** `POST /api/recommend`  
**Authentication:** Required  
**Content-Type:** `application/json`

**Request Body:**
```json
{
  "N": 90,
  "P": 42,
  "K": 43,
  "temperature": 20.87,
  "humidity": 82.00,
  "ph": 6.50,
  "rainfall": 202.93
}
```

**Parameter Description:**
- `N` (number): Nitrogen content in soil (0-140)
- `P` (number): Phosphorus content in soil (5-145)
- `K` (number): Potassium content in soil (5-205)
- `temperature` (number): Temperature in Celsius (8-44)
- `humidity` (number): Relative humidity percentage (14-100)
- `ph` (number): pH value of soil (3.5-9.9)
- `rainfall` (number): Rainfall in mm (20-300)

**Success Response (200):**
```json
{
  "success": true,
  "message": "Crop recommendation retrieved from Python service",
  "data": {
    "crop": "rice",
    "confidence": 0.95,
    "input": {
      "N": 90,
      "P": 42,
      "K": 43,
      "temperature": 20.87,
      "humidity": 82.00,
      "ph": 6.50,
      "rainfall": 202.93
    }
  },
  "cached": false,
  "latency": "245ms"
}
```

**Available Crops (22 total):**
rice, maize, chickpea, kidney beans, pigeon peas, moth beans, mung bean, black gram, lentil, pomegranate, banana, mango, grapes, watermelon, muskmelon, apple, orange, papaya, coconut, cotton, jute, coffee

---

### 5. Disease Detection
**Endpoint:** `POST /api/disease-detect`  
**Authentication:** Required  
**Content-Type:** `multipart/form-data`

**Request Body:**
Form data with image file:
- **file**: Image file (JPEG, PNG) of plant leaf

**Example using JavaScript Fetch:**
```javascript
const formData = new FormData();
formData.append('file', imageFile); // imageFile is File object from input

fetch('http://localhost:5000/api/disease-detect', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
})
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Disease detection completed",
  "data": {
    "disease": "Tomato___Late_blight",
    "confidence": 0.98,
    "all_predictions": [
      {
        "class": "Tomato___Late_blight",
        "confidence": 0.98
      },
      {
        "class": "Tomato___Early_blight",
        "confidence": 0.015
      },
      {
        "class": "Tomato___healthy",
        "confidence": 0.005
      }
    ]
  },
  "latency": "1234ms"
}
```

**Available Disease Classes (38 total):**
Apple___Apple_scab, Apple___Black_rot, Apple___Cedar_apple_rust, Apple___healthy, Blueberry___healthy, Cherry_(including_sour)___Powdery_mildew, Cherry_(including_sour)___healthy, Corn_(maize)___Cercospora_leaf_spot_Gray_leaf_spot, Corn_(maize)___Common_rust_, Corn_(maize)___Northern_Leaf_Blight, Corn_(maize)___healthy, Grape___Black_rot, Grape___Esca_(Black_Measles), Grape___Leaf_blight_(Isariopsis_Leaf_Spot), Grape___healthy, Orange___Haunglongbing_(Citrus_greening), Peach___Bacterial_spot, Peach___healthy, Pepper,_bell___Bacterial_spot, Pepper,_bell___healthy, Potato___Early_blight, Potato___Late_blight, Potato___healthy, Raspberry___healthy, Soybean___healthy, Squash___Powdery_mildew, Strawberry___Leaf_scorch, Strawberry___healthy, Tomato___Bacterial_spot, Tomato___Early_blight, Tomato___Late_blight, Tomato___Leaf_Mold, Tomato___Septoria_leaf_spot, Tomato___Spider_mites_Two-spotted_spider_mite, Tomato___Target_Spot, Tomato___Tomato_Yellow_Leaf_Curl_Virus, Tomato___Tomato_mosaic_virus, Tomato___healthy

---

### 6. Get User History
**Endpoint:** `GET /api/history`  
**Authentication:** Required  
**Content-Type:** `application/json`

**Request:** No body required (userId extracted from JWT token)

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "65f3a1b2c4d5e6f7g8h9i0j1",
      "userId": "65f3a1b2c4d5e6f7g8h9i0j1",
      "action": "CROP_RECOMMENDATION",
      "details": {
        "input": {
          "N": 90,
          "P": 42,
          "K": 43,
          "temperature": 20.87,
          "humidity": 82.00,
          "ph": 6.50,
          "rainfall": 202.93
        },
        "result": {
          "crop": "rice",
          "confidence": 0.95
        },
        "route": "/api/recommend"
      },
      "timestamp": "2026-01-23T10:30:00.000Z"
    },
    {
      "_id": "65f3a1b2c4d5e6f7g8h9i0j2",
      "userId": "65f3a1b2c4d5e6f7g8h9i0j1",
      "action": "DISEASE_DETECTION",
      "details": {
        "route": "/api/disease-detect",
        "file": "tomato_leaf.jpg",
        "result": {
          "disease": "Tomato___Late_blight",
          "confidence": 0.98
        }
      },
      "timestamp": "2026-01-23T10:25:00.000Z"
    }
  ]
}
```

---

### 7. Health Check (Protected)
**Endpoint:** `GET /api/health`  
**Authentication:** Required  
**Content-Type:** `application/json`

**Success Response (200):**
```json
{
  "success": true,
  "message": "Gateway Health Check",
  "services": {
    "cropRecommendation": "UP",
    "diseaseDetection": "UP"
  },
  "timestamp": "2026-01-23T10:30:00.000Z"
}
```

---

## Public Health Endpoints
These endpoints do NOT require authentication:

### 8. Gateway Root
**Endpoint:** `GET /`  
**Authentication:** Not required

**Response (200):**
```json
{
  "message": "API Gateway is running",
  "status": "ok",
  "timestamp": "2026-01-23T10:30:00.000Z"
}
```

---

### 9. Gateway Health
**Endpoint:** `GET /health`  
**Authentication:** Not required

**Response (200):**
```json
{
  "message": "Gateway Health Check",
  "status": "healthy",
  "redis": "connected",
  "timestamp": "2026-01-23T10:30:00.000Z"
}
```

---

## Error Responses

### Rate Limit Exceeded (429)
```json
{
  "success": false,
  "message": "Too many requests, please try again later."
}
```

### Unauthorized (401)
```json
{
  "success": false,
  "message": "Unauthorized: Invalid or missing token"
}
```

### Not Found (404)
```json
{
  "success": false,
  "message": "Route not found",
  "path": "/api/invalid"
}
```

### Internal Server Error (500)
```json
{
  "success": false,
  "message": "Internal server error",
  "error": "Error details here"
}
```

---

## Implementation Examples

### JavaScript/React Example

```javascript
// API Configuration
const API_BASE_URL = 'http://localhost:5000';

// Store token after login/register
const saveToken = (token) => {
  localStorage.setItem('authToken', token);
};

// Get token
const getToken = () => {
  return localStorage.getItem('authToken');
};

// Register
const register = async (username, email, password) => {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password })
  });
  
  const data = await response.json();
  
  if (data.success) {
    saveToken(data.data.token);
  }
  
  return data;
};

// Login
const login = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  const data = await response.json();
  
  if (data.success) {
    saveToken(data.data.token);
  }
  
  return data;
};

// Crop Recommendation
const getCropRecommendation = async (soilData) => {
  const token = getToken();
  
  const response = await fetch(`${API_BASE_URL}/api/recommend`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(soilData)
  });
  
  return await response.json();
};

// Disease Detection
const detectDisease = async (imageFile) => {
  const token = getToken();
  const formData = new FormData();
  formData.append('file', imageFile);
  
  const response = await fetch(`${API_BASE_URL}/api/disease-detect`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });
  
  return await response.json();
};

// Get History
const getUserHistory = async () => {
  const token = getToken();
  
  const response = await fetch(`${API_BASE_URL}/api/history`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  return await response.json();
};
```

---

## Notes

1. **Single Entry Point:** ALL API calls go through the gateway at port 5000
2. **Authentication:** Store the JWT token from login/register and include it in the `Authorization` header for protected routes
3. **Rate Limiting:** The gateway enforces a limit of 20 requests per minute per IP
4. **Caching:** Crop recommendations are cached for 1 hour with identical inputs
5. **CORS:** The gateway has CORS enabled for all origins in development
6. **Timeout:** Requests timeout after 30 seconds for crop recommendations and 60 seconds for disease detection
7. **File Upload:** Disease detection accepts JPEG and PNG images
8. **History Logging:** All successful crop recommendations and disease detections are automatically logged

---

## Microservices Architecture (Internal - Not Exposed to Frontend)

The gateway internally routes to these services:
- **Auth Service:** Port 4000 (user authentication)
- **Crop Service:** Port 8001 (ML crop recommendations)
- **Disease Service:** Port 8002 (CNN disease detection)
- **History Service:** Port 8003 (audit logs)

**Frontend developers should ONLY interact with port 5000** and never call these internal ports directly.

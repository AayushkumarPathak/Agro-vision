# 🌾 Agro Vision - Complete API Routes Documentation
## Frontend Development Guide

### 📍 Base URL
**All API calls go through Gateway on port 5000 ONLY**

```
Development: http://localhost:5000
Production: https://api.yourdomain.com
```

> ⚠️ **CRITICAL:** Frontend should NEVER directly call ports 4000, 8001, 8002, or 8003. All requests MUST go through port 5000.

---

## 📑 Quick Reference Table

| # | Method | Endpoint | Auth Required | Description |
|---|--------|----------|---------------|-------------|
| 1 | POST | `/api/auth/register` | ❌ No | Register new user |
| 2 | POST | `/api/auth/login` | ❌ No | Login user |
| 3 | POST | `/api/auth/verify` | ❌ No | Verify JWT token |
| 4 | POST | `/api/recommend` | ✅ Yes | Get crop recommendation |
| 5 | POST | `/api/disease-detect` | ✅ Yes | Detect plant disease |
| 6 | GET | `/api/history` | ✅ Yes | Get user activity history |
| 7 | GET | `/api/health` | ✅ Yes | Check services status |
| 8 | GET | `/` | ❌ No | Gateway root status |
| 9 | GET | `/health` | ❌ No | Public health check |

---

# 1️⃣ Register User

Create a new user account.

## HTTP Request
```http
POST http://localhost:5000/api/auth/register
Content-Type: application/json
```

## Request Headers
```
Content-Type: application/json
```

## Request Body
```json
{
  "username": "john_farmer",
  "email": "john.farmer@example.com",
  "password": "SecurePass123!"
}
```

### Field Validation
| Field | Type | Required | Validation |
|-------|------|----------|------------|
| username | string | ✅ Yes | 3-50 characters, alphanumeric + underscore |
| email | string | ✅ Yes | Valid email format |
| password | string | ✅ Yes | Minimum 6 characters |

## Success Response (201 Created)
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "65f3a1b2c4d5e6f7g8h9i0j1",
      "username": "john_farmer",
      "email": "john.farmer@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2NWYzYTFiMmM0ZDVlNmY3ZzhoOWkwajEiLCJlbWFpbCI6ImpvaG4uZmFybWVyQGV4YW1wbGUuY29tIiwiaWF0IjoxNjQwMjYyMDAwLCJleHAiOjE2NDA4NjY4MDB9.signature"
  }
}
```

### What to Do with Response
- Save `data.token` to localStorage
- Save `data.user` to state/context
- Redirect to dashboard
- Token expires in 7 days

## Error Responses

### Email Already Exists (400)
```json
{
  "success": false,
  "message": "Email already exists"
}
```

### Validation Error (400)
```json
{
  "success": false,
  "message": "Validation failed"
}
```

### Service Unavailable (500)
```json
{
  "success": false,
  "message": "Auth service unavailable"
}
```

## Frontend Code Example
```javascript
async function registerUser(username, email, password) {
  try {
    const response = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, email, password })
    });

    const data = await response.json();

    if (response.ok && data.success) {
      // Save token
      localStorage.setItem('authToken', data.data.token);
      localStorage.setItem('user', JSON.stringify(data.data.user));
      
      // Redirect to dashboard
      window.location.href = '/dashboard';
    } else {
      // Show error
      alert(data.message || 'Registration failed');
    }
  } catch (error) {
    console.error('Network error:', error);
    alert('Unable to connect to server');
  }
}
```

---

# 2️⃣ Login User

Authenticate existing user.

## HTTP Request
```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json
```

## Request Headers
```
Content-Type: application/json
```

## Request Body
```json
{
  "email": "john.farmer@example.com",
  "password": "SecurePass123!"
}
```

### Field Validation
| Field | Type | Required | Validation |
|-------|------|----------|------------|
| email | string | ✅ Yes | Valid email format |
| password | string | ✅ Yes | Not empty |

## Success Response (200 OK)
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "65f3a1b2c4d5e6f7g8h9i0j1",
      "username": "john_farmer",
      "email": "john.farmer@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2NWYzYTFiMmM0ZDVlNmY3ZzhoOWkwajEiLCJlbWFpbCI6ImpvaG4uZmFybWVyQGV4YW1wbGUuY29tIiwiaWF0IjoxNjQwMjYyMDAwLCJleHAiOjE2NDA4NjY4MDB9.signature"
  }
}
```

## Error Responses

### Invalid Credentials (401)
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

### Missing Fields (400)
```json
{
  "success": false,
  "message": "Email and password are required"
}
```

## Frontend Code Example
```javascript
async function loginUser(email, password) {
  try {
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (response.ok && data.success) {
      localStorage.setItem('authToken', data.data.token);
      localStorage.setItem('user', JSON.stringify(data.data.user));
      window.location.href = '/dashboard';
    } else {
      alert(data.message || 'Login failed');
    }
  } catch (error) {
    alert('Network error');
  }
}
```

---

# 3️⃣ Verify Token

Validate JWT token.

## HTTP Request
```http
POST http://localhost:5000/api/auth/verify
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json
```

## Request Headers
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

## Request Body
```json
{}
```
*Body can be empty*

## Success Response (200 OK)
```json
{
  "success": true,
  "message": "Token is valid",
  "data": {
    "user": {
      "userId": "65f3a1b2c4d5e6f7g8h9i0j1",
      "email": "john.farmer@example.com",
      "iat": 1640262000,
      "exp": 1640866800
    }
  }
}
```

## Error Responses

### No Token (401)
```json
{
  "success": false,
  "message": "No token provided"
}
```

### Invalid Token (401)
```json
{
  "success": false,
  "message": "Invalid token"
}
```

## Frontend Code Example
```javascript
async function verifyToken() {
  const token = localStorage.getItem('authToken');
  
  if (!token) {
    window.location.href = '/login';
    return;
  }

  try {
    const response = await fetch('http://localhost:5000/api/auth/verify', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({})
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      // Token invalid or expired
      localStorage.clear();
      window.location.href = '/login';
    }
  } catch (error) {
    console.error('Verification failed:', error);
  }
}
```

---

# 4️⃣ Crop Recommendation 
## 🔒 Protected Route - Requires JWT Token

Get AI-powered crop recommendation based on soil and climate data.

## HTTP Request
```http
POST http://localhost:5000/api/recommend
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json
```

## Request Headers
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

## Request Body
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

### Field Descriptions & Valid Ranges
| Field | Description | Type | Min | Max | Unit | Example |
|-------|-------------|------|-----|-----|------|---------|
| N | Nitrogen ratio | number | 0 | 140 | ratio | 90 |
| P | Phosphorus ratio | number | 5 | 145 | ratio | 42 |
| K | Potassium ratio | number | 5 | 205 | ratio | 43 |
| temperature | Ambient temperature | number | 8 | 44 | °C | 20.87 |
| humidity | Relative humidity | number | 14 | 100 | % | 82.00 |
| ph | Soil pH value | number | 3.5 | 9.9 | pH | 6.50 |
| rainfall | Annual rainfall | number | 20 | 300 | mm | 202.93 |

### All Fields Are REQUIRED ✅

## Success Response (200 OK)
```json
{
  "success": true,
  "message": "Crop recommendation retrieved from Python service",
  "data": {
    "crop": "rice",
    "confidence": 0.95,
    "recommendation": {
      "crop_name": "Rice",
      "predicted_crop": "rice",
      "input_parameters": {
        "N": 90,
        "P": 42,
        "K": 43,
        "temperature": 20.87,
        "humidity": 82.00,
        "ph": 6.50,
        "rainfall": 202.93
      }
    }
  },
  "cached": false,
  "latency": "245ms"
}
```

### Response Field Explanations
- `success`: Request status
- `data.crop`: Recommended crop (lowercase, use for database)
- `data.confidence`: Model confidence (0-1, multiply by 100 for percentage)
- `cached`: `true` if served from cache (same inputs in last hour)
- `latency`: Processing time

### Available Crops (22 options)
```
rice, maize, chickpea, kidney beans, pigeon peas, moth beans, 
mung bean, black gram, lentil, pomegranate, banana, mango, 
grapes, watermelon, muskmelon, apple, orange, papaya, coconut, 
cotton, jute, coffee
```

## Error Responses

### Missing Fields (400)
```json
{
  "success": false,
  "message": "Missing required fields: N, P, K, temperature, humidity, ph, rainfall"
}
```

### Invalid Values (400)
```json
{
  "success": false,
  "message": "Invalid input values"
}
```

### Unauthorized (401)
```json
{
  "success": false,
  "message": "Unauthorized: Invalid or missing token"
}
```

### Rate Limit (429)
```json
{
  "success": false,
  "message": "Too many requests, please try again later."
}
```

## Frontend Code Example
```javascript
async function getCropRecommendation(soilData) {
  const token = localStorage.getItem('authToken');

  // Validate input before sending
  const requiredFields = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall'];
  for (const field of requiredFields) {
    if (!soilData[field]) {
      alert(`Missing field: ${field}`);
      return;
    }
  }

  try {
    const response = await fetch('http://localhost:5000/api/recommend', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(soilData)
    });

    const data = await response.json();

    if (response.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
      return;
    }

    if (response.ok && data.success) {
      console.log('Recommended Crop:', data.data.crop);
      console.log('Confidence:', (data.data.confidence * 100).toFixed(2) + '%');
      console.log('Was Cached:', data.cached);
      
      // Display result to user
      return data.data;
    } else {
      alert(data.message || 'Recommendation failed');
    }
  } catch (error) {
    alert('Network error');
  }
}

// Usage example
const soilData = {
  N: 90,
  P: 42,
  K: 43,
  temperature: 20.87,
  humidity: 82.00,
  ph: 6.50,
  rainfall: 202.93
};

getCropRecommendation(soilData);
```

---

# 5️⃣ Disease Detection
## 🔒 Protected Route - Requires JWT Token

Detect plant diseases from leaf images using deep learning.

## HTTP Request
```http
POST http://localhost:5000/api/disease-detect
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: multipart/form-data
```

## Request Headers
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: multipart/form-data
```
*Note: Browser automatically sets Content-Type for FormData*

## Request Body (Form Data)
```
Form Data:
  file: [Binary Image File]
```

### File Requirements
- **Field name:** `file` (must be exactly this)
- **Formats:** JPEG (.jpg, .jpeg), PNG (.png)
- **Max size:** 10MB
- **Content:** Clear image of plant leaf
- **Recommended:** Well-lit, focused leaf image

## Success Response (200 OK)
```json
{
  "success": true,
  "message": "Disease detection completed",
  "data": {
    "disease": "Tomato___Late_blight",
    "confidence": 0.9823,
    "disease_info": {
      "plant": "Tomato",
      "disease_name": "Late blight",
      "scientific_name": "Phytophthora infestans"
    },
    "top_predictions": [
      {
        "class": "Tomato___Late_blight",
        "confidence": 0.9823,
        "percentage": "98.23%"
      },
      {
        "class": "Tomato___Early_blight",
        "confidence": 0.0145,
        "percentage": "1.45%"
      },
      {
        "class": "Tomato___healthy",
        "confidence": 0.0032,
        "percentage": "0.32%"
      }
    ]
  },
  "latency": "1234ms"
}
```

### Response Field Explanations
- `data.disease`: Detected disease class (use for database)
- `data.confidence`: Model confidence (0-1)
- `data.disease_info`: Parsed, human-readable info
- `data.top_predictions`: Top 3 predictions with percentages
- `latency`: Processing time (image preprocessing + CNN inference)

### Available Disease Classes (38 Total)

**Apple (4):**
- Apple___Apple_scab
- Apple___Black_rot
- Apple___Cedar_apple_rust
- Apple___healthy

**Blueberry (1):**
- Blueberry___healthy

**Cherry (2):**
- Cherry_(including_sour)___Powdery_mildew
- Cherry_(including_sour)___healthy

**Corn/Maize (4):**
- Corn_(maize)___Cercospora_leaf_spot_Gray_leaf_spot
- Corn_(maize)___Common_rust_
- Corn_(maize)___Northern_Leaf_Blight
- Corn_(maize)___healthy

**Grape (4):**
- Grape___Black_rot
- Grape___Esca_(Black_Measles)
- Grape___Leaf_blight_(Isariopsis_Leaf_Spot)
- Grape___healthy

**Orange (1):**
- Orange___Haunglongbing_(Citrus_greening)

**Peach (2):**
- Peach___Bacterial_spot
- Peach___healthy

**Pepper/Bell (2):**
- Pepper,_bell___Bacterial_spot
- Pepper,_bell___healthy

**Potato (3):**
- Potato___Early_blight
- Potato___Late_blight
- Potato___healthy

**Raspberry (1):**
- Raspberry___healthy

**Soybean (1):**
- Soybean___healthy

**Squash (1):**
- Squash___Powdery_mildew

**Strawberry (2):**
- Strawberry___Leaf_scorch
- Strawberry___healthy

**Tomato (10):**
- Tomato___Bacterial_spot
- Tomato___Early_blight
- Tomato___Late_blight
- Tomato___Leaf_Mold
- Tomato___Septoria_leaf_spot
- Tomato___Spider_mites_Two-spotted_spider_mite
- Tomato___Target_Spot
- Tomato___Tomato_Yellow_Leaf_Curl_Virus
- Tomato___Tomato_mosaic_virus
- Tomato___healthy

## Error Responses

### No File (400)
```json
{
  "success": false,
  "message": "No image file provided"
}
```

### Invalid File Type (400)
```json
{
  "success": false,
  "message": "Invalid file type. Only JPEG and PNG images are allowed"
}
```

### File Too Large (413)
```json
{
  "success": false,
  "message": "File size exceeds maximum limit of 10MB"
}
```

### Unauthorized (401)
```json
{
  "success": false,
  "message": "Unauthorized: Invalid or missing token"
}
```

## Frontend Code Example (Plain JavaScript)
```javascript
async function detectDisease(imageFile) {
  const token = localStorage.getItem('authToken');

  // Validate file
  if (!imageFile) {
    alert('Please select an image file');
    return;
  }

  const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
  if (!validTypes.includes(imageFile.type)) {
    alert('Please select a JPEG or PNG image');
    return;
  }

  if (imageFile.size > 10 * 1024 * 1024) {
    alert('File size must be less than 10MB');
    return;
  }

  // Create FormData
  const formData = new FormData();
  formData.append('file', imageFile);

  try {
    const response = await fetch('http://localhost:5000/api/disease-detect', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
        // DO NOT set Content-Type - browser sets it automatically with boundary
      },
      body: formData
    });

    const data = await response.json();

    if (response.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
      return;
    }

    if (response.ok && data.success) {
      console.log('Disease:', data.data.disease);
      console.log('Plant:', data.data.disease_info.plant);
      console.log('Disease Name:', data.data.disease_info.disease_name);
      console.log('Confidence:', (data.data.confidence * 100).toFixed(2) + '%');
      
      // Display results
      return data.data;
    } else {
      alert(data.message || 'Detection failed');
    }
  } catch (error) {
    alert('Network error');
  }
}

// Usage with file input
const fileInput = document.getElementById('imageInput');
fileInput.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (file) {
    detectDisease(file);
  }
});
```

## Frontend Code Example (React)
```javascript
import React, { useState } from 'react';

function DiseaseDetector() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    
    const token = localStorage.getItem('authToken');

    try {
      const response = await fetch('http://localhost:5000/api/disease-detect', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setResult(data.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <input 
          type="file" 
          accept="image/jpeg,image/png" 
          onChange={handleFileChange}
        />
        {preview && <img src={preview} alt="Preview" style={{maxWidth: '300px'}} />}
        <button type="submit" disabled={loading || !file}>
          {loading ? 'Analyzing...' : 'Detect Disease'}
        </button>
      </form>

      {result && (
        <div>
          <h3>{result.disease_info.disease_name}</h3>
          <p>Plant: {result.disease_info.plant}</p>
          <p>Confidence: {(result.confidence * 100).toFixed(2)}%</p>
        </div>
      )}
    </div>
  );
}
```

---

# 6️⃣ Get User History
## 🔒 Protected Route - Requires JWT Token

Retrieve user's crop recommendations and disease detection history.

## HTTP Request
```http
GET http://localhost:5000/api/history
Authorization: Bearer YOUR_TOKEN_HERE
```

## Request Headers
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Request Body
**No body required.** User ID extracted from JWT token automatically.

## Success Response (200 OK)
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
      "timestamp": "2026-01-23T10:30:15.234Z"
    },
    {
      "_id": "65f3a1b2c4d5e6f7g8h9i0j2",
      "userId": "65f3a1b2c4d5e6f7g8h9i0j1",
      "action": "DISEASE_DETECTION",
      "details": {
        "route": "/api/disease-detect",
        "file": "tomato_leaf_sample.jpg",
        "result": {
          "disease": "Tomato___Late_blight",
          "confidence": 0.98
        }
      },
      "timestamp": "2026-01-23T09:15:42.567Z"
    }
  ]
}
```

### Response Structure
- `data`: Array of history records (newest first)
- `action`: Either `CROP_RECOMMENDATION` or `DISEASE_DETECTION`
- `details`: Varies by action type
- `timestamp`: ISO 8601 datetime

### Empty History (200 OK)
```json
{
  "success": true,
  "data": []
}
```

## Error Responses

### Missing User ID (400)
```json
{
  "success": false,
  "message": "Missing userId in token"
}
```

### Unauthorized (401)
```json
{
  "success": false,
  "message": "Unauthorized: Invalid or missing token"
}
```

## Frontend Code Example
```javascript
async function getUserHistory() {
  const token = localStorage.getItem('authToken');

  try {
    const response = await fetch('http://localhost:5000/api/history', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (response.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
      return;
    }

    if (response.ok && data.success) {
      const history = data.data;
      
      history.forEach(record => {
        const date = new Date(record.timestamp).toLocaleString();
        
        if (record.action === 'CROP_RECOMMENDATION') {
          console.log(`${date}: Recommended ${record.details.result.crop}`);
        } else if (record.action === 'DISEASE_DETECTION') {
          console.log(`${date}: Detected ${record.details.result.disease}`);
        }
      });

      return history;
    }
  } catch (error) {
    console.error('Failed to load history:', error);
  }
}
```

---

# 7️⃣ Health Check
## 🔒 Protected Route - Requires JWT Token

Check status of backend services.

## HTTP Request
```http
GET http://localhost:5000/api/health
Authorization: Bearer YOUR_TOKEN_HERE
```

## Request Headers
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Request Body
**No body required.**

## Success Response (200 OK)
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

### Service Status Values
- `UP`: Service is running and responding
- `DOWN`: Service is not responding

## Frontend Code Example
```javascript
async function checkServiceHealth() {
  const token = localStorage.getItem('authToken');

  try {
    const response = await fetch('http://localhost:5000/api/health', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (data.success) {
      console.log('Crop Service:', data.services.cropRecommendation);
      console.log('Disease Service:', data.services.diseaseDetection);
      
      if (data.services.cropRecommendation === 'DOWN') {
        alert('Crop recommendation service is currently unavailable');
      }
      
      if (data.services.diseaseDetection === 'DOWN') {
        alert('Disease detection service is currently unavailable');
      }
    }
  } catch (error) {
    console.error('Health check failed:', error);
  }
}
```

---

# 8️⃣ Gateway Root
## 🔓 Public Route - No Authentication Required

Basic status check for API gateway.

## HTTP Request
```http
GET http://localhost:5000/
```

## Request Headers
**None required**

## Request Body
**No body**

## Success Response (200 OK)
```json
{
  "message": "API Gateway is running",
  "status": "ok",
  "timestamp": "2026-01-23T10:30:00.000Z"
}
```

## Frontend Code Example
```javascript
async function pingGateway() {
  try {
    const response = await fetch('http://localhost:5000/');
    const data = await response.json();
    
    console.log(data.message); // "API Gateway is running"
    return data.status === 'ok';
  } catch (error) {
    console.error('Gateway is down');
    return false;
  }
}
```

---

# 9️⃣ Public Health Check
## 🔓 Public Route - No Authentication Required

Check gateway and Redis status without authentication.

## HTTP Request
```http
GET http://localhost:5000/health
```

## Request Headers
**None required**

## Request Body
**No body**

## Success Response (200 OK)
```json
{
  "message": "Gateway Health Check",
  "status": "healthy",
  "redis": "connected",
  "timestamp": "2026-01-23T10:30:00.000Z"
}
```

### Redis Status Values
- `connected`: Caching is working
- `disconnected`: Caching unavailable (may be slower)

## Frontend Code Example
```javascript
async function checkPublicHealth() {
  try {
    const response = await fetch('http://localhost:5000/health');
    const data = await response.json();
    
    if (data.redis === 'disconnected') {
      console.warn('Cache is down - responses may be slower');
    }
    
    return data;
  } catch (error) {
    console.error('Health check failed');
  }
}
```

---

# 🔴 Common Error Codes

## HTTP Status Codes Reference

| Code | Name | Meaning | Action |
|------|------|---------|--------|
| 200 | OK | Success | Process data |
| 201 | Created | User registered | Save token |
| 400 | Bad Request | Invalid input | Show error |
| 401 | Unauthorized | Invalid/missing token | Redirect to login |
| 404 | Not Found | Route doesn't exist | Check URL |
| 413 | Payload Too Large | File > 10MB | Compress image |
| 429 | Too Many Requests | Rate limit hit | Wait 60 seconds |
| 500 | Server Error | Service down | Show error, retry |

## Rate Limiting (429)
```json
{
  "success": false,
  "message": "Too many requests, please try again later."
}
```

**Limit:** 20 requests per minute per IP

**Frontend Handling:**
```javascript
if (response.status === 429) {
  alert('Too many requests. Please wait a minute.');
  // Implement exponential backoff
  setTimeout(() => retryRequest(), 60000);
}
```

## Unauthorized (401)
```json
{
  "success": false,
  "message": "Unauthorized: Invalid or missing token"
}
```

**Frontend Handling:**
```javascript
if (response.status === 401) {
  localStorage.clear();
  window.location.href = '/login';
}
```

## Route Not Found (404)
```json
{
  "success": false,
  "message": "Route not found",
  "path": "/api/wrong-route"
}
```

---

# 💻 Complete Frontend Integration

## API Service Module (api.js)
```javascript
const API_BASE_URL = 'http://localhost:5000';

class AgriAPI {
  static getToken() {
    return localStorage.getItem('authToken');
  }

  static saveToken(token) {
    localStorage.setItem('authToken', token);
  }

  static clearAuth() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  }

  static async request(endpoint, options = {}) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
      const data = await response.json();

      if (response.status === 401) {
        this.clearAuth();
        window.location.href = '/login';
        throw new Error('Session expired');
      }

      if (response.status === 429) {
        throw new Error('Too many requests. Please wait.');
      }

      return { ...data, statusCode: response.status };
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // 1. Register
  static async register(username, email, password) {
    const data = await this.request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });

    if (data.success) {
      this.saveToken(data.data.token);
      localStorage.setItem('user', JSON.stringify(data.data.user));
    }

    return data;
  }

  // 2. Login
  static async login(email, password) {
    const data = await this.request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (data.success) {
      this.saveToken(data.data.token);
      localStorage.setItem('user', JSON.stringify(data.data.user));
    }

    return data;
  }

  // 3. Verify Token
  static async verifyToken() {
    const token = this.getToken();
    if (!token) throw new Error('No token');

    return await this.request('/api/auth/verify', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({})
    });
  }

  // 4. Crop Recommendation
  static async getCropRecommendation(soilData) {
    const token = this.getToken();

    return await this.request('/api/recommend', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(soilData)
    });
  }

  // 5. Disease Detection
  static async detectDisease(imageFile) {
    const token = this.getToken();
    const formData = new FormData();
    formData.append('file', imageFile);

    return await this.request('/api/disease-detect', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
  }

  // 6. Get History
  static async getUserHistory() {
    const token = this.getToken();

    return await this.request('/api/history', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
  }

  // 7. Health Check (Protected)
  static async getHealthStatus() {
    const token = this.getToken();

    return await this.request('/api/health', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
  }

  // 8. Gateway Root
  static async checkGateway() {
    return await this.request('/');
  }

  // 9. Public Health
  static async checkPublicHealth() {
    return await this.request('/health');
  }
}

export default AgriAPI;
```

## Usage Examples

### Login Page
```javascript
import AgriAPI from './api';

async function handleLogin(email, password) {
  try {
    const result = await AgriAPI.login(email, password);
    
    if (result.success) {
      window.location.href = '/dashboard';
    } else {
      alert(result.message);
    }
  } catch (error) {
    alert('Login failed: ' + error.message);
  }
}
```

### Protected Route Guard
```javascript
import AgriAPI from './api';

async function checkAuth() {
  try {
    const result = await AgriAPI.verifyToken();
    return result.success;
  } catch (error) {
    // Token invalid, redirect handled by API class
    return false;
  }
}

// Use in router or component mount
if (!await checkAuth()) {
  // Will auto-redirect to login
}
```

---

# 📊 Summary

## Key Points for Frontend Developers

1. **✅ Single Entry Point**: All requests to `http://localhost:5000` only
2. **✅ JWT Token**: Store after login/register, include in `Authorization` header
3. **✅ Token Expiry**: 7 days - redirect to login on 401 errors
4. **✅ Rate Limiting**: 20 requests/minute - handle 429 errors
5. **✅ CORS**: Enabled in development
6. **✅ Caching**: Crop recommendations cached for 1 hour
7. **✅ Auto Logging**: History tracked automatically
8. **✅ File Uploads**: Use FormData, max 10MB

## Request Flow

```
Frontend (Port 3000)
    ↓
API Gateway (Port 5000)
    ↓
[Auth/Crop/Disease/History Services]
    ↓
Response back to Frontend
```

## Authentication Flow

```
1. User registers/logs in → Receive JWT token
2. Store token in localStorage
3. Include token in all protected route requests
4. On 401 error → Clear storage, redirect to login
```

---

**All routes documented! Ready for frontend development! 🚀**

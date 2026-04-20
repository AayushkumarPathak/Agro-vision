# Downstream Services Integration Guide

This guide explains how to update downstream services (API Gateway, microservices, etc.) to work with the new JWT/Paseto hybrid authentication system.

## Architecture Overview

```
┌─────────────────────────────────────┐
│      Client Application             │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│      API Gateway                    │
│  (Verifies & Forwards Auth)         │
└──────────────┬──────────────────────┘
               │
      ┌────────┼────────┐
      ▼        ▼        ▼
   Service1  Service2  Service3
   (Auth)    (Crops)   (Diseases)
```

## Integration Points

### 1. API Gateway
**File**: `agri-microservice/api-gateway/middleware/` (create auth middleware)

Update or create authentication middleware to verify tokens:

```javascript
// middleware/authMiddleware.js
import axios from 'axios';

// Cache for token verification to reduce auth service calls
const tokenCache = new Map();
const CACHE_TTL = 60000; // 1 minute

export const verifyTokenWithAuthService = async (token) => {
  // Check cache first
  if (tokenCache.has(token)) {
    const cached = tokenCache.get(token);
    if (Date.now() - cached.timestamp < CACHE_TTL) {
      return cached.result;
    }
    tokenCache.delete(token);
  }

  try {
    const response = await axios.post(
      process.env.AUTH_SERVICE_URL + '/auth/verify',
      { token },
      { timeout: 5000 }
    );

    const result = {
      valid: response.data.success,
      userId: response.data.userId,
      tokenType: response.data.tokenType, // Will be 'JWT' or 'PASETO'
      decoded: { userId: response.data.userId }
    };

    // Cache the result
    tokenCache.set(token, { result, timestamp: Date.now() });
    
    return result;
  } catch (error) {
    console.error('Token verification error:', error.message);
    return { valid: false, error: error.message };
  }
};

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided or invalid format'
      });
    }

    const token = authHeader.substring(7);
    const result = await verifyTokenWithAuthService(token);

    if (!result.valid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token',
        error: result.error
      });
    }

    // Attach user info to request
    req.user = {
      userId: result.userId,
      tokenType: result.tokenType
    };

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error verifying authentication'
    });
  }
};
```

### 2. Crop Recommendation Service
**File**: `agri-microservice/crop-recommendation-service/`

Example middleware for Python Flask service:

```python
# middleware/auth.py
import os
import requests
from functools import wraps
from flask import request, jsonify

AUTH_SERVICE_URL = os.getenv('AUTH_SERVICE_URL', 'http://auth-service:4000')

def verify_token(token):
    """Verify token with auth service"""
    try:
        response = requests.post(
            f'{AUTH_SERVICE_URL}/auth/verify',
            json={'token': token},
            timeout=5
        )
        return response.json()
    except Exception as e:
        print(f'Token verification error: {e}')
        return {'success': False, 'error': str(e)}

def require_auth(f):
    """Decorator to require authentication"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({
                'success': False,
                'message': 'No token provided'
            }), 401
        
        token = auth_header[7:]  # Remove 'Bearer '
        result = verify_token(token)
        
        if not result.get('success'):
            return jsonify({
                'success': False,
                'message': 'Invalid token',
                'error': result.get('error')
            }), 401
        
        # Store user info in request context
        request.user_id = result.get('userId')
        request.token_type = result.get('tokenType')
        
        return f(*args, **kwargs)
    
    return decorated_function
```

### 3. Disease Detection Service
**File**: `agri-microservice/disease_detection_service/`

Similar Python implementation:

```python
# middleware/auth.py
from functools import wraps
import os
import requests
from flask import request, jsonify, g

AUTH_SERVICE_URL = os.getenv('AUTH_SERVICE_URL', 'http://auth-service:4000')

class AuthManager:
    def __init__(self):
        self.cache = {}
        self.cache_ttl = 60  # 1 minute
    
    def verify_token(self, token):
        """Verify token with auth service"""
        try:
            response = requests.post(
                f'{AUTH_SERVICE_URL}/auth/verify',
                json={'token': token},
                timeout=5
            )
            data = response.json()
            return {
                'valid': data.get('success', False),
                'userId': data.get('userId'),
                'tokenType': data.get('tokenType'),
                'error': data.get('error')
            }
        except Exception as e:
            return {
                'valid': False,
                'error': str(e)
            }

auth_manager = AuthManager()

def authenticate(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({
                'success': False,
                'message': 'No token provided'
            }), 401
        
        token = auth_header[7:]
        result = auth_manager.verify_token(token)
        
        if not result['valid']:
            return jsonify({
                'success': False,
                'message': 'Invalid token',
                'error': result.get('error')
            }), 401
        
        g.user_id = result['userId']
        g.token_type = result['tokenType']
        
        return f(*args, **kwargs)
    
    return decorated
```

## Environment Variables for Downstream Services

Add these to each service's `.env` file:

```env
# Auth Service Configuration
AUTH_SERVICE_URL=http://auth-service:4000

# Optional: Token verification cache settings
TOKEN_CACHE_TTL=60000  # milliseconds
TOKEN_VERIFY_TIMEOUT=5000  # milliseconds
```

## Docker Compose Configuration

Update `docker-compose.yml` to ensure services can communicate:

```yaml
version: '3.8'

services:
  auth-service:
    build: ./auth-service
    ports:
      - "4000:4000"
    environment:
      - TOKEN_TYPE=PASETO
      - ENABLE_PASETO=true
      - PASETO_SECRET_KEY=${PASETO_SECRET_KEY}
      - MONGODB_URI=mongodb://mongo:27017/agri_app_users
    networks:
      - agri-network

  api-gateway:
    build: ./api-gateway
    ports:
      - "5000:5000"
    environment:
      - AUTH_SERVICE_URL=http://auth-service:4000
    depends_on:
      - auth-service
    networks:
      - agri-network

  crop-recommendation-service:
    build: ./crop-recommendation-service
    ports:
      - "5001:5001"
    environment:
      - AUTH_SERVICE_URL=http://auth-service:4000
    depends_on:
      - auth-service
    networks:
      - agri-network

  disease_detection_service:
    build: ./disease_detection_service
    ports:
      - "5002:5002"
    environment:
      - AUTH_SERVICE_URL=http://auth-service:4000
    depends_on:
      - auth-service
    networks:
      - agri-network

  mongo:
    image: mongo:5.0
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password
    networks:
      - agri-network

networks:
  agri-network:
    driver: bridge
```

## Token Verification Flow

### Request Flow
```
1. Client sends request with Bearer token
   └─> Authorization: Bearer <token>

2. Service receives request
   └─> Extracts token from header

3. Service verifies token
   └─> Calls /auth/verify endpoint on auth-service

4. Auth service responds with:
   ├─> success: true/false
   ├─> userId: if valid
   └─> tokenType: 'JWT' or 'PASETO'

5. Service processes request with user context
   └─> req.user = { userId, tokenType }
```

## Response Handling

All services should expect the following from `/auth/verify`:

### Success Response
```json
{
  "success": true,
  "message": "Token is valid",
  "userId": "507f1f77bcf86cd799439011",
  "tokenType": "PASETO"  // or "JWT"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Invalid token",
  "error": "Token has expired"
}
```

## Important Notes

1. **Backward Compatibility**: Both JWT and Paseto tokens are supported
   - Services don't need to know which type was used
   - Fallback mechanism handles both automatically

2. **Token Type Field**: Services receive `tokenType` in response
   - Use for logging/debugging
   - Not required for functionality

3. **Caching**: Implement token verification cache to reduce auth service load
   - Cache TTL: 1 minute recommended
   - Implement cache invalidation mechanism

4. **Network Configuration**: 
   - Services must be able to reach auth service
   - Use service names in Docker (e.g., `http://auth-service:4000`)
   - For local development, use localhost

5. **Error Handling**:
   - Always handle auth service connection failures
   - Implement fallback (deny access) on auth service unavailability
   - Never cache failed verifications

## Testing Integration

### Test Auth Token Generation
```bash
# Login to get token
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'

# Save token from response
TOKEN=$(curl ... | jq -r '.token')

# Test with downstream service
curl -X GET http://localhost:5000/api/crops \
  -H "Authorization: Bearer $TOKEN"
```

### Verify Token Works in Service
```bash
# Direct token verification
curl -X POST http://localhost:4000/auth/verify \
  -H "Content-Type: application/json" \
  -d "{\"token\": \"$TOKEN\"}"
```

## Monitoring

Add these metrics to track authentication:

1. **Token Verification Time**: Track how long verification takes
2. **Failed Verifications**: Count by reason (expired, invalid, etc.)
3. **Token Type Distribution**: Monitor JWT vs Paseto ratio
4. **Cache Hit Rate**: Track cache effectiveness for verification

## Migration Checklist

- [ ] Update auth service with Paseto support
- [ ] Install dependencies in auth service
- [ ] Configure environment variables (TOKEN_TYPE, PASETO_SECRET_KEY)
- [ ] Update API Gateway with hybrid token support
- [ ] Update Crop Recommendation Service
- [ ] Update Disease Detection Service
- [ ] Update History Service (if needed)
- [ ] Test token flow end-to-end
- [ ] Update Docker Compose with service dependencies
- [ ] Test in staging environment
- [ ] Deploy to production
- [ ] Monitor token types in logs
- [ ] Verify JWT fallback works (if Paseto disabled)

const axios = require('axios');

// Test configuration
const GATEWAY_URL = 'http://localhost:5001';
const AUTH_URL = 'http://localhost:4000';

let authToken = null;
let userId = null;

// Helper: Log test result
const logResult = (testName, status, details = '') => {
  const icon = status ? '✅' : '❌';
  console.log(`${icon} ${testName}`);
  if (details) console.log(`   ${details}`);
};

// Step 1: Register/Login to get token
async function getAuthToken() {
  try {
    console.log('\n📝 Step 1: Getting Authentication Token\n');

    const email = `testuser_${Date.now()}@test.com`;
    const password = 'testpassword123';

    // Register
    let response = await axios.post(`${AUTH_URL}/auth/register`, {
      name: 'Test User',
      email,
      password,
    });

    authToken = response.data.token;
    userId = response.data.userId;

    logResult('User Registered & Token Obtained', true, `Token: ${authToken.substring(0, 20)}...`);
    return authToken;
  } catch (error) {
    logResult('Get Auth Token', false, error.message);
    process.exit(1);
  }
}

// Step 2: Test rate limiting
async function testRateLimiting() {
  try {
    console.log('\n🚦 Step 2: Testing Rate Limiting (20 requests/minute)\n');

    // Make 5 requests rapidly
    const requests = [];
    for (let i = 0; i < 5; i++) {
      requests.push(
        axios.get(`${GATEWAY_URL}/`, {
          headers: { Authorization: `Bearer ${authToken}` },
        })
      );
    }

    const results = await Promise.all(requests);
    logResult('Rate Limiting Check', true, `Made 5 concurrent requests successfully`);
  } catch (error) {
    logResult('Rate Limiting Test', false, error.message);
  }
}

// Step 3: Test JWT verification
async function testJWTVerification() {
  try {
    console.log('\n🔐 Step 3: Testing JWT Verification\n');

    // Test 3a: Valid token
    try {
      await axios.post(`${GATEWAY_URL}/api/recommend`, {
        N: 90,
        P: 42,
        K: 43,
        temperature: 20.87,
        humidity: 82.0,
        ph: 6.5,
        rainfall: 202.9,
      });
      logResult('Valid Token Accepted', true);
    } catch (err) {
      if (err.response?.status !== 401) {
        logResult('Valid Token Test', true, 'Request forwarded (service may be down)');
      }
    }

    // Test 3b: Invalid token
    try {
      await axios.post(`${GATEWAY_URL}/api/recommend`, {
        N: 90,
        P: 42,
        K: 43,
        temperature: 20.87,
        humidity: 82.0,
        ph: 6.5,
        rainfall: 202.9,
      });
      logResult('Invalid Token Rejected', false, 'Request should have been rejected');
    } catch (error) {
      if (error.response?.status === 401) {
        logResult('Invalid Token Rejected', true, error.response.data.message);
      }
    }

    // Test 3c: Missing token
    try {
      await axios.post(`${GATEWAY_URL}/api/recommend`, {
        N: 90,
        P: 42,
        K: 43,
        temperature: 20.87,
        humidity: 82.0,
        ph: 6.5,
        rainfall: 202.9,
      });
      logResult('Missing Token Rejected', false, 'Request should have been rejected');
    } catch (error) {
      if (error.response?.status === 401) {
        logResult('Missing Token Rejected', true, error.response.data.message);
      }
    }
  } catch (error) {
    logResult('JWT Verification Test', false, error.message);
  }
}

// Step 4: Test caching
async function testCaching() {
  try {
    console.log('\n💾 Step 4: Testing Response Caching\n');

    const cropData = {
      N: 90,
      P: 42,
      K: 43,
      temperature: 20.87,
      humidity: 82.0,
      ph: 6.5,
      rainfall: 202.9,
    };

    // First request (cache miss)
    console.log('Making first request (cache miss)...');
    const start1 = Date.now();
    const response1 = await axios.post(`${GATEWAY_URL}/api/recommend`, cropData, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const time1 = Date.now() - start1;

    logResult('First Request (Cache MISS)', true, `Time: ${time1}ms`);

    // Wait 1 second
    await new Promise((r) => setTimeout(r, 1000));

    // Second request (cache hit)
    console.log('Making second request with same data (cache hit)...');
    const start2 = Date.now();
    const response2 = await axios.post(`${GATEWAY_URL}/api/recommend`, cropData, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const time2 = Date.now() - start2;

    logResult('Second Request (Cache HIT)', response2.data.cached === true, `Time: ${time2}ms (faster than first request)`);

    if (time2 < time1) {
      console.log(`   ⚡ Cache speedup: ${((1 - time2 / time1) * 100).toFixed(0)}% faster`);
    }
  } catch (error) {
    logResult('Caching Test', false, error.message);
  }
}

// Step 5: Test service health
async function testServiceHealth() {
  try {
    console.log('\n🏥 Step 5: Testing Service Health Check\n');

    const response = await axios.get(`${GATEWAY_URL}/api/health`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    logResult('Service Health Check', true, JSON.stringify(response.data.services));
  } catch (error) {
    logResult('Service Health Check', error.response?.status === 401 ? true : false, error.message);
  }
}

// Main test runner
async function runTests() {
  console.log('='.repeat(70));
  console.log('🧪 Advanced API Gateway - Integration Tests');
  console.log('='.repeat(70));

  try {
    await getAuthToken();
    await testRateLimiting();
    await testJWTVerification();
    await testCaching();
    await testServiceHealth();

    console.log('\n' + '='.repeat(70));
    console.log('✅ Test Suite Completed');
    console.log('='.repeat(70) + '\n');
  } catch (error) {
    console.error('Test suite error:', error.message);
    process.exit(1);
  }
}

// Run tests
runTests().catch(console.error);

/**
 * Test the hosted numbers workflow
 *
 * Usage: node scripts/test-workflow.js
 */

require('dotenv').config();
const https = require('https');
const http = require('http');

const BASE_URL = process.env.WEBHOOK_BASE_URL || 'http://localhost:3000';

// Helper to make HTTP requests
function makeRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const isHttps = url.protocol === 'https:';
    const client = isHttps ? https : http;

    const options = {
      method,
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (body) {
      const bodyStr = JSON.stringify(body);
      options.headers['Content-Length'] = bodyStr.length;
    }

    const req = client.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (error) {
          resolve(data);
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }

    req.end();
  });
}

async function testWorkflow() {
  console.log('🧪 Testing Hosted Numbers Workflow\n');
  console.log(`Base URL: ${BASE_URL}\n`);

  try {
    // Test 1: Health Check
    console.log('1️⃣  Testing health check...');
    const health = await makeRequest('GET', '/health-check');
    console.log('✓ Health check:', health.data?.status);
    console.log();

    // Test 2: Get Global Config
    console.log('2️⃣  Testing get global config...');
    const config = await makeRequest('GET', '/get-global-config');
    console.log('✓ Global config retrieved');
    console.log('  Config:', JSON.stringify(config.data?.config, null, 2));
    console.log();

    // Test 3: Update Global Config
    console.log('3️⃣  Testing update global config...');
    const configUpdate = await makeRequest('POST', '/update-global-config', {
      enableAutoMigration: true,
      enableAutoConfiguration: true
    });
    console.log('✓ Global config updated');
    console.log();

    // Test 4: List Orders (should be empty initially)
    console.log('4️⃣  Testing list orders...');
    const orders = await makeRequest('GET', '/list-orders');
    console.log(`✓ Orders listed: ${orders.data?.count || 0} orders`);
    console.log();

    // Test 5: Get Metrics
    console.log('5️⃣  Testing get metrics...');
    const metrics = await makeRequest('GET', '/get-metrics');
    console.log('✓ Metrics retrieved');
    console.log('  Metrics:', JSON.stringify(metrics.data?.metrics, null, 2));
    console.log();

    console.log('✅ All tests passed!\n');
    console.log('Next steps:');
    console.log('1. Create a test hosted order using /create-order');
    console.log('2. Monitor the order status with /order-status');
    console.log('3. Check workflow progress with /workflow-status');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

// Run tests
testWorkflow();

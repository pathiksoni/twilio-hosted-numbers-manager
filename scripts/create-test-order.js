/**
 * Create a test hosted order
 *
 * Usage: node scripts/create-test-order.js <phoneNumber> <addressSid> <email>
 */

require('dotenv').config();
const https = require('https');
const http = require('http');

const BASE_URL = process.env.WEBHOOK_BASE_URL || 'http://localhost:3000';

const args = process.argv.slice(2);

if (args.length < 3) {
  console.error('Usage: node scripts/create-test-order.js <phoneNumber> <addressSid> <email>');
  console.error('Example: node scripts/create-test-order.js +15555551234 ADxxxxxxxx test@example.com');
  process.exit(1);
}

const [phoneNumber, addressSid, email] = args;

function makeRequest(method, path, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const isHttps = url.protocol === 'https:';
    const client = isHttps ? https : http;

    const bodyStr = JSON.stringify(body);

    const options = {
      method,
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': bodyStr.length
      }
    };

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
    req.write(bodyStr);
    req.end();
  });
}

async function createTestOrder() {
  console.log('📞 Creating test hosted order\n');
  console.log(`Phone Number: ${phoneNumber}`);
  console.log(`Address SID: ${addressSid}`);
  console.log(`Email: ${email}\n`);

  try {
    const response = await makeRequest('POST', '/create-order', {
      phoneNumber,
      addressSid,
      email,
      smsCapable: true,
      config: {
        enableAutoMigration: true,
        enableAutoConfiguration: true
      }
    });

    if (response.success) {
      console.log('✅ Order created successfully!\n');
      console.log('Order ID:', response.data.orderId);
      console.log('Status:', response.data.status);
      console.log('Webhook Configured:', response.data.webhookConfigured);
      console.log('\nCheck status with:');
      console.log(`curl ${BASE_URL}/order-status?orderId=${response.data.orderId}`);
    } else {
      console.error('❌ Failed to create order:', response.error);
      process.exit(1);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createTestOrder();

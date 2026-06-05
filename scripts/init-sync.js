/**
 * Initialize Twilio Sync resources
 *
 * Creates required Sync Maps, Lists, and initial configuration
 *
 * Usage: node scripts/init-sync.js
 */

require('dotenv').config();
const twilio = require('twilio');

const accountSid = process.env.ACCOUNT_SID;
const authToken = process.env.AUTH_TOKEN;
const syncServiceSid = process.env.SYNC_SERVICE_SID;

if (!accountSid || !authToken || !syncServiceSid) {
  console.error('Error: Missing required environment variables');
  console.error('Required: ACCOUNT_SID, AUTH_TOKEN, SYNC_SERVICE_SID');
  process.exit(1);
}

const client = twilio(accountSid, authToken);
const syncService = client.sync.v1.services(syncServiceSid);

async function initializeSyncResources() {
  console.log('🚀 Initializing Twilio Sync resources...\n');

  try {
    // Create Sync Maps
    await createOrUpdateMap('global-config', 'Global configuration settings');
    await createOrUpdateMap('order-configs', 'Order-specific configuration overrides');
    await createOrUpdateMap('phone-number-mappings', 'Phone number SID to order ID mappings');

    // Create Sync Lists
    await createOrUpdateList('active-orders', 'Currently tracked orders');
    await createOrUpdateList('failed-orders', 'Orders that require manual intervention');

    // Initialize default global configuration
    await initializeGlobalConfig();

    console.log('\n✅ Sync resources initialized successfully!');
    console.log('\nNext steps:');
    console.log('1. Update .env with your WEBHOOK_BASE_URL (after deployment)');
    console.log('2. Run: npm start (for local development)');
    console.log('3. Or: twilio serverless:deploy (for production deployment)');

  } catch (error) {
    console.error('\n❌ Error initializing Sync resources:', error.message);
    process.exit(1);
  }
}

async function createOrUpdateMap(uniqueName, description) {
  try {
    const map = await syncService.syncMaps(uniqueName).fetch();
    console.log(`✓ Sync Map exists: ${uniqueName}`);
    return map;
  } catch (error) {
    if (error.code === 20404) {
      const newMap = await syncService.syncMaps.create({
        uniqueName,
        ttl: 0 // No expiration
      });
      console.log(`✓ Created Sync Map: ${uniqueName}`);
      return newMap;
    }
    throw error;
  }
}

async function createOrUpdateList(uniqueName, description) {
  try {
    const list = await syncService.syncLists(uniqueName).fetch();
    console.log(`✓ Sync List exists: ${uniqueName}`);
    return list;
  } catch (error) {
    if (error.code === 20404) {
      const newList = await syncService.syncLists.create({
        uniqueName,
        ttl: 0 // No expiration
      });
      console.log(`✓ Created Sync List: ${uniqueName}`);
      return newList;
    }
    throw error;
  }
}

async function initializeGlobalConfig() {
  try {
    // Check if config already exists
    const existingConfig = await syncService
      .syncMaps('global-config')
      .syncMapItems('config')
      .fetch();

    console.log('✓ Global config already initialized');
    console.log('  Current config:', JSON.stringify(existingConfig.data, null, 2));

  } catch (error) {
    if (error.code === 20404) {
      // Create default configuration
      const defaultConfig = {
        targetSubaccountSid: null,
        messagingConfig: {
          smsUrl: null,
          smsMethod: 'POST',
          smsFallbackUrl: null,
          smsFallbackMethod: 'POST',
          statusCallback: null,
          statusCallbackMethod: 'POST'
        },
        webhookConfig: {
          statusCallbackUrl: null,
          statusCallbackMethod: 'POST'
        },
        enableAutoMigration: true,
        enableAutoConfiguration: true,
        pollingInterval: 30000,
        maxPollingAttempts: 100,
        useWebhooks: true
      };

      await syncService
        .syncMaps('global-config')
        .syncMapItems
        .create({
          key: 'config',
          data: defaultConfig,
          ttl: 0
        });

      console.log('✓ Initialized global config with defaults');
      console.log('  You can update this via the /update-global-config endpoint');
    } else {
      throw error;
    }
  }
}

// Run the initialization
initializeSyncResources();

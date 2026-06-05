/**
 * Configuration management helper
 */

const syncHelper = require(Runtime.getAssets()['/sync-helper.js'].path);

const GLOBAL_CONFIG_MAP = 'global-config';
const ORDER_CONFIGS_MAP = 'order-configs';

/**
 * Get global configuration from Sync
 */
async function getGlobalConfig(syncService) {
  try {
    const config = await syncHelper.getMapItem(syncService, GLOBAL_CONFIG_MAP, 'config');

    if (!config) {
      // Return default configuration
      return getDefaultConfig();
    }

    return config;
  } catch (error) {
    console.error('Error fetching global config:', error);
    return getDefaultConfig();
  }
}

/**
 * Update global configuration
 */
async function updateGlobalConfig(syncService, updates) {
  try {
    const currentConfig = await getGlobalConfig(syncService);
    const newConfig = mergeDeep(currentConfig, updates);

    await syncHelper.setMapItem(syncService, GLOBAL_CONFIG_MAP, 'config', newConfig);

    return newConfig;
  } catch (error) {
    throw new Error(`Failed to update global config: ${error.message}`);
  }
}

/**
 * Get order-specific configuration
 */
async function getOrderConfig(syncService, orderId) {
  try {
    const config = await syncHelper.getMapItem(syncService, ORDER_CONFIGS_MAP, orderId);
    return config;
  } catch (error) {
    console.error(`Error fetching order config for ${orderId}:`, error);
    return null;
  }
}

/**
 * Set order-specific configuration
 */
async function setOrderConfig(syncService, orderId, config) {
  try {
    await syncHelper.setMapItem(syncService, ORDER_CONFIGS_MAP, orderId, config);
    return config;
  } catch (error) {
    throw new Error(`Failed to set order config: ${error.message}`);
  }
}

/**
 * Get merged configuration (order-specific overrides global)
 */
async function getMergedConfig(syncService, orderId) {
  const globalConfig = await getGlobalConfig(syncService);
  const orderConfig = await getOrderConfig(syncService, orderId);

  if (!orderConfig) {
    return globalConfig;
  }

  return mergeDeep(globalConfig, orderConfig);
}

/**
 * Get default configuration
 */
function getDefaultConfig() {
  return {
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
}

/**
 * Deep merge objects
 */
function mergeDeep(target, source) {
  const output = { ...target };

  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach(key => {
      if (isObject(source[key])) {
        if (!(key in target)) {
          output[key] = source[key];
        } else {
          output[key] = mergeDeep(target[key], source[key]);
        }
      } else {
        output[key] = source[key];
      }
    });
  }

  return output;
}

/**
 * Check if value is an object
 */
function isObject(item) {
  return item && typeof item === 'object' && !Array.isArray(item);
}

/**
 * Validate configuration
 */
function validateConfig(config) {
  const errors = [];

  // Validate subaccount SID format if provided
  if (config.targetSubaccountSid && !config.targetSubaccountSid.startsWith('AC')) {
    errors.push('targetSubaccountSid must start with AC');
  }

  // Validate messaging URLs if provided
  if (config.messagingConfig?.smsUrl) {
    try {
      new URL(config.messagingConfig.smsUrl);
    } catch {
      errors.push('messagingConfig.smsUrl must be a valid URL');
    }
  }

  if (config.messagingConfig?.smsFallbackUrl) {
    try {
      new URL(config.messagingConfig.smsFallbackUrl);
    } catch {
      errors.push('messagingConfig.smsFallbackUrl must be a valid URL');
    }
  }

  // Validate webhook URL if provided
  if (config.webhookConfig?.statusCallbackUrl) {
    try {
      new URL(config.webhookConfig.statusCallbackUrl);
    } catch {
      errors.push('webhookConfig.statusCallbackUrl must be a valid URL');
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Build webhook callback URL
 */
function buildWebhookUrl(context, orderId) {
  const baseUrl = context.WEBHOOK_BASE_URL;

  if (!baseUrl) {
    throw new Error('WEBHOOK_BASE_URL not configured');
  }

  return `${baseUrl}/webhook-status-callback?orderId=${orderId}`;
}

module.exports = {
  getGlobalConfig,
  updateGlobalConfig,
  getOrderConfig,
  setOrderConfig,
  getMergedConfig,
  getDefaultConfig,
  validateConfig,
  buildWebhookUrl,
  mergeDeep
};

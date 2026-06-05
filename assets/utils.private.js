/**
 * Utility functions for Twilio Serverless
 */

/**
 * Create a standard response object
 */
function createResponse(statusCode, body) {
  const response = new Twilio.Response();
  response.setStatusCode(statusCode);
  response.appendHeader('Content-Type', 'application/json');
  response.setBody(body);
  return response;
}

/**
 * Create success response
 */
function successResponse(data, message = 'Success') {
  return createResponse(200, {
    success: true,
    message,
    data,
    timestamp: new Date().toISOString()
  });
}

/**
 * Create error response
 */
function errorResponse(error, statusCode = 500) {
  console.error('Error:', error);
  return createResponse(statusCode, {
    success: false,
    error: error.message || error,
    timestamp: new Date().toISOString()
  });
}

/**
 * Validate required parameters
 */
function validateRequired(params, requiredFields) {
  const missing = [];

  for (const field of requiredFields) {
    if (!params[field]) {
      missing.push(field);
    }
  }

  if (missing.length > 0) {
    throw new Error(`Missing required parameters: ${missing.join(', ')}`);
  }
}

/**
 * Validate API key for protected endpoints
 */
function validateApiKey(context, providedKey) {
  const validKey = context.API_KEY;

  if (!validKey) {
    throw new Error('API_KEY not configured');
  }

  if (providedKey !== validKey) {
    throw new Error('Invalid API key');
  }

  return true;
}

/**
 * Parse request body
 */
function parseRequestBody(event) {
  try {
    if (typeof event.request?.body === 'string') {
      return JSON.parse(event.request.body);
    }
    return event;
  } catch (error) {
    throw new Error('Invalid JSON in request body');
  }
}

/**
 * Generate unique correlation ID
 */
function generateCorrelationId() {
  return `corr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Log with correlation ID
 */
function logWithContext(correlationId, level, message, data = {}) {
  const logEntry = {
    correlationId,
    level,
    message,
    timestamp: new Date().toISOString(),
    ...data
  };

  console.log(JSON.stringify(logEntry));
}

/**
 * Extract phone number SID from hosted order items
 */
function extractPhoneNumberSids(hostedOrderItems) {
  const phoneNumberSids = [];

  if (!hostedOrderItems || !Array.isArray(hostedOrderItems)) {
    return phoneNumberSids;
  }

  for (const item of hostedOrderItems) {
    if (item.phoneNumberSid) {
      phoneNumberSids.push({
        sid: item.phoneNumberSid,
        friendlyName: item.friendlyName || item.phoneNumber,
        status: item.status
      });
    }
  }

  return phoneNumberSids;
}

/**
 * Merge configurations with priority: order-specific > global
 */
function mergeConfigs(globalConfig, orderConfig) {
  if (!orderConfig) {
    return globalConfig;
  }

  return {
    ...globalConfig,
    ...orderConfig,
    messagingConfig: {
      ...(globalConfig?.messagingConfig || {}),
      ...(orderConfig?.messagingConfig || {})
    },
    webhookConfig: {
      ...(globalConfig?.webhookConfig || {}),
      ...(orderConfig?.webhookConfig || {})
    }
  };
}

/**
 * Check if webhook signature is valid
 */
function validateWebhookSignature(context, event) {
  const twilioSignature = event.request?.headers['x-twilio-signature'];

  if (!twilioSignature) {
    return false;
  }

  const url = `https://${event.request.headers.host}${event.request.url}`;
  const params = event;

  // Use Twilio's built-in validation
  const twilio = require('twilio');
  const authToken = context.AUTH_TOKEN;

  return twilio.validateRequest(authToken, twilioSignature, url, params);
}

/**
 * Retry logic with exponential backoff
 */
async function retryWithBackoff(fn, maxAttempts = 3, baseDelay = 1000) {
  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt < maxAttempts) {
        const delay = baseDelay * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
}

module.exports = {
  createResponse,
  successResponse,
  errorResponse,
  validateRequired,
  validateApiKey,
  parseRequestBody,
  generateCorrelationId,
  logWithContext,
  extractPhoneNumberSids,
  mergeConfigs,
  validateWebhookSignature,
  retryWithBackoff
};

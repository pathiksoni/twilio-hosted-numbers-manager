/**
 * Twilio API helper functions
 */

/**
 * Create a hosted number order
 */
async function createHostedOrder(twilioClient, params) {
  const {
    phoneNumber,
    addressSid,
    email,
    ccEmails = [],
    smsCapable = true,
    callbackUrl,
    callbackMethod = 'POST'
  } = params;

  try {
    const order = await twilioClient.numbers.v2.hostedNumber.hostedNumberOrders.create({
      phoneNumber,
      addressSid,
      email,
      ccEmails,
      smsCapable,
      ...(callbackUrl && {
        statusCallbackUrl: callbackUrl,
        statusCallbackMethod: callbackMethod
      })
    });

    return order;
  } catch (error) {
    throw new Error(`Failed to create hosted order: ${error.message}`);
  }
}

/**
 * Get hosted order status
 */
async function getHostedOrderStatus(twilioClient, orderSid) {
  try {
    const order = await twilioClient.numbers.v2.hostedNumber.hostedNumberOrders(orderSid).fetch();
    return order;
  } catch (error) {
    throw new Error(`Failed to fetch order status: ${error.message}`);
  }
}

/**
 * Get hosted order items (phone numbers)
 */
async function getHostedOrderItems(twilioClient, orderSid) {
  try {
    const items = await twilioClient.numbers.v2.hostedNumber
      .hostedNumberOrders(orderSid)
      .items
      .list();

    return items;
  } catch (error) {
    throw new Error(`Failed to fetch order items: ${error.message}`);
  }
}

/**
 * Migrate phone number to subaccount
 */
async function migrateNumberToSubaccount(twilioClient, phoneNumberSid, targetSubaccountSid) {
  try {
    // Update the phone number's account SID to move it to the subaccount
    const phoneNumber = await twilioClient
      .incomingPhoneNumbers(phoneNumberSid)
      .update({
        accountSid: targetSubaccountSid
      });

    return phoneNumber;
  } catch (error) {
    throw new Error(`Failed to migrate number: ${error.message}`);
  }
}

/**
 * Configure messaging URLs for a phone number
 */
async function configureMessaging(twilioClient, phoneNumberSid, messagingConfig) {
  const {
    smsUrl,
    smsMethod = 'POST',
    smsFallbackUrl,
    smsFallbackMethod = 'POST',
    statusCallback,
    statusCallbackMethod = 'POST'
  } = messagingConfig;

  try {
    const updateParams = {};

    if (smsUrl) {
      updateParams.smsUrl = smsUrl;
      updateParams.smsMethod = smsMethod;
    }

    if (smsFallbackUrl) {
      updateParams.smsFallbackUrl = smsFallbackUrl;
      updateParams.smsFallbackMethod = smsFallbackMethod;
    }

    if (statusCallback) {
      updateParams.statusCallback = statusCallback;
      updateParams.statusCallbackMethod = statusCallbackMethod;
    }

    const phoneNumber = await twilioClient
      .incomingPhoneNumbers(phoneNumberSid)
      .update(updateParams);

    return phoneNumber;
  } catch (error) {
    throw new Error(`Failed to configure messaging: ${error.message}`);
  }
}

/**
 * Get phone number details
 */
async function getPhoneNumber(twilioClient, phoneNumberSid) {
  try {
    const phoneNumber = await twilioClient
      .incomingPhoneNumbers(phoneNumberSid)
      .fetch();

    return phoneNumber;
  } catch (error) {
    throw new Error(`Failed to fetch phone number: ${error.message}`);
  }
}

/**
 * Validate that a subaccount exists
 */
async function validateSubaccount(twilioClient, subaccountSid) {
  try {
    const account = await twilioClient
      .api
      .accounts(subaccountSid)
      .fetch();

    return {
      valid: true,
      status: account.status,
      friendlyName: account.friendlyName
    };
  } catch (error) {
    if (error.code === 20404) {
      return {
        valid: false,
        error: 'Subaccount not found'
      };
    }
    throw new Error(`Failed to validate subaccount: ${error.message}`);
  }
}

/**
 * Get phone number configuration
 */
async function getPhoneNumberConfig(twilioClient, phoneNumberSid) {
  try {
    const phoneNumber = await twilioClient
      .incomingPhoneNumbers(phoneNumberSid)
      .fetch();

    return {
      smsUrl: phoneNumber.smsUrl,
      smsMethod: phoneNumber.smsMethod,
      smsFallbackUrl: phoneNumber.smsFallbackUrl,
      smsFallbackMethod: phoneNumber.smsFallbackMethod,
      statusCallback: phoneNumber.statusCallback,
      statusCallbackMethod: phoneNumber.statusCallbackMethod,
      voiceUrl: phoneNumber.voiceUrl,
      voiceMethod: phoneNumber.voiceMethod
    };
  } catch (error) {
    throw new Error(`Failed to get phone number config: ${error.message}`);
  }
}

/**
 * Create a subaccount client for operations on behalf of subaccount
 */
function getSubaccountClient(context, subaccountSid) {
  const accountSid = context.ACCOUNT_SID;
  const authToken = context.AUTH_TOKEN;

  const Twilio = require('twilio');

  // Create a client authenticated as the main account but operating on the subaccount
  return new Twilio(accountSid, authToken, {
    accountSid: subaccountSid
  });
}

/**
 * Test URL accessibility (basic check)
 */
async function testUrlAccessibility(url) {
  try {
    const https = require('https');
    const http = require('http');
    const urlModule = require('url');

    const parsedUrl = urlModule.parse(url);
    const protocol = parsedUrl.protocol === 'https:' ? https : http;

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        resolve({ accessible: false, error: 'Timeout' });
      }, 5000);

      const req = protocol.get(url, (res) => {
        clearTimeout(timeout);
        resolve({
          accessible: true,
          statusCode: res.statusCode
        });
      });

      req.on('error', (error) => {
        clearTimeout(timeout);
        resolve({
          accessible: false,
          error: error.message
        });
      });
    });
  } catch (error) {
    return {
      accessible: false,
      error: error.message
    };
  }
}

module.exports = {
  createHostedOrder,
  getHostedOrderStatus,
  getHostedOrderItems,
  migrateNumberToSubaccount,
  configureMessaging,
  getPhoneNumber,
  validateSubaccount,
  getPhoneNumberConfig,
  getSubaccountClient,
  testUrlAccessibility
};

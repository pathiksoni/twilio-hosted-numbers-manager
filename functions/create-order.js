/**
 * Create a new hosted number order and start tracking
 *
 * POST /create-order
 *
 * Body:
 * {
 *   "phoneNumber": "+15555551234",
 *   "addressSid": "ADxxxxxxxx",
 *   "email": "user@example.com",
 *   "ccEmails": ["admin@example.com"],
 *   "smsCapable": true,
 *   "config": {
 *     "targetSubaccountSid": "ACxxxxxxxx",
 *     "messagingConfig": {...}
 *   }
 * }
 */

const utils = require(Runtime.getAssets()['/utils.js'].path);
const authHelper = require(Runtime.getAssets()['/auth-helper.js'].path);
const syncHelper = require(Runtime.getAssets()['/sync-helper.js'].path);
const twilioHelper = require(Runtime.getAssets()['/twilio-helper.js'].path);
const configHelper = require(Runtime.getAssets()['/config-helper.js'].path);

exports.handler = async function(context, event, callback) {
  // Check authentication
  const authError = authHelper.requireAuth(context, event);
  if (authError) {
    return callback(null, authError);
  }

  const correlationId = utils.generateCorrelationId();

  try {
    utils.logWithContext(correlationId, 'INFO', 'Create order request received', { event });

    // Parse request body
    const body = utils.parseRequestBody(event);

    // Validate required parameters
    utils.validateRequired(body, ['phoneNumber', 'addressSid', 'email']);

    const { phoneNumber, addressSid, email, ccEmails, smsCapable, config } = body;

    // Initialize Twilio and Sync clients
    const twilioClient = context.getTwilioClient();
    const syncService = syncHelper.getSyncClient(context, twilioClient);

    // Build webhook callback URL
    let callbackUrl = null;
    try {
      callbackUrl = configHelper.buildWebhookUrl(context, 'placeholder');
      // We'll update this with the actual order SID after creation
    } catch (error) {
      utils.logWithContext(correlationId, 'WARN', 'Webhook URL not configured', { error: error.message });
    }

    // Create hosted order via Twilio API
    utils.logWithContext(correlationId, 'INFO', 'Creating hosted order', { phoneNumber });

    const order = await twilioHelper.createHostedOrder(twilioClient, {
      phoneNumber,
      addressSid,
      email,
      ccEmails: ccEmails || [],
      smsCapable: smsCapable !== false,
      callbackUrl: callbackUrl ? callbackUrl.replace('placeholder', '{ORDER_SID}') : null
    });

    utils.logWithContext(correlationId, 'INFO', 'Hosted order created', {
      orderSid: order.sid,
      status: order.status
    });

    // Store order-specific configuration if provided
    if (config) {
      await configHelper.setOrderConfig(syncService, order.sid, config);
      utils.logWithContext(correlationId, 'INFO', 'Order config stored', { orderSid: order.sid });
    }

    // Update callback URL with actual order SID
    if (callbackUrl) {
      const actualCallbackUrl = configHelper.buildWebhookUrl(context, order.sid);
      try {
        await twilioClient.numbers.v2.hostedNumber
          .hostedNumberOrders(order.sid)
          .update({
            statusCallbackUrl: actualCallbackUrl
          });
        utils.logWithContext(correlationId, 'INFO', 'Webhook callback configured', { url: actualCallbackUrl });
      } catch (error) {
        utils.logWithContext(correlationId, 'WARN', 'Failed to update callback URL', { error: error.message });
      }
    }

    // Initialize order state in Sync
    const initialState = await syncHelper.initializeOrderState(syncService, order.sid, {
      status: order.status,
      phoneNumbers: [{
        friendlyName: phoneNumber,
        sid: null,
        status: 'pending'
      }],
      config: config || {}
    });

    utils.logWithContext(correlationId, 'INFO', 'Order tracking initialized', { orderSid: order.sid });

    // Return success response
    const response = utils.successResponse({
      orderId: order.sid,
      status: order.status,
      phoneNumber,
      tracking: initialState,
      webhookConfigured: !!callbackUrl
    }, 'Hosted order created successfully');

    callback(null, response);

  } catch (error) {
    utils.logWithContext(correlationId, 'ERROR', 'Create order failed', { error: error.message, stack: error.stack });
    callback(null, utils.errorResponse(error));
  }
};

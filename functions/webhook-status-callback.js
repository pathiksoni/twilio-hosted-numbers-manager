/**
 * Webhook handler for Twilio hosted order status callbacks
 *
 * POST /webhook-status-callback?orderId=HOxxxxxxxx
 *
 * Receives status updates from Twilio and triggers downstream workflows
 */

const utils = require(Runtime.getAssets()['/utils.js'].path);
const syncHelper = require(Runtime.getAssets()['/sync-helper.js'].path);
const twilioHelper = require(Runtime.getAssets()['/twilio-helper.js'].path);
const configHelper = require(Runtime.getAssets()['/config-helper.js'].path);

exports.handler = async function(context, event, callback) {
  const correlationId = utils.generateCorrelationId();

  try {
    utils.logWithContext(correlationId, 'INFO', 'Webhook received', { event });

    // Validate webhook signature
    const isValid = utils.validateWebhookSignature(context, event);
    if (!isValid) {
      utils.logWithContext(correlationId, 'ERROR', 'Invalid webhook signature');
      return callback(null, utils.errorResponse('Invalid signature', 403));
    }

    // Get order ID from query params
    const orderId = event.orderId || event.OrderSid;

    if (!orderId) {
      return callback(null, utils.errorResponse('Missing orderId', 400));
    }

    utils.logWithContext(correlationId, 'INFO', 'Processing webhook for order', { orderId });

    // Initialize clients
    const twilioClient = context.getTwilioClient();
    const syncService = syncHelper.getSyncClient(context, twilioClient);

    // Get current order state from Sync
    const currentState = await syncHelper.getDocumentData(syncService, `order-${orderId}`);

    if (!currentState) {
      utils.logWithContext(correlationId, 'WARN', 'Order not found in Sync', { orderId });
      return callback(null, utils.errorResponse('Order not found', 404));
    }

    // Fetch latest order details from Twilio
    const order = await twilioHelper.getHostedOrderStatus(twilioClient, orderId);
    const orderItems = await twilioHelper.getHostedOrderItems(twilioClient, orderId);

    utils.logWithContext(correlationId, 'INFO', 'Order status fetched', {
      orderId,
      status: order.status,
      itemCount: orderItems.length
    });

    // Extract phone number SIDs
    const phoneNumberSids = utils.extractPhoneNumberSids(orderItems);

    utils.logWithContext(correlationId, 'INFO', 'Phone number SIDs extracted', {
      count: phoneNumberSids.length,
      sids: phoneNumberSids
    });

    // Update order state
    const updatedState = await syncHelper.updateOrderState(syncService, orderId, {
      status: order.status,
      phoneNumbers: phoneNumberSids.map(pn => ({
        friendlyName: pn.friendlyName,
        sid: pn.sid,
        status: pn.status || order.status,
        migratedAt: null,
        configuredAt: null
      }))
    });

    // Check if we have phone number SIDs and should trigger downstream workflows
    if (phoneNumberSids.length > 0 && phoneNumberSids.some(pn => pn.sid)) {
      utils.logWithContext(correlationId, 'INFO', 'Phone number SIDs available, triggering workflows', { orderId });

      // Get merged configuration
      const config = await configHelper.getMergedConfig(syncService, orderId);

      // Process each phone number
      for (const phoneNumber of phoneNumberSids) {
        if (!phoneNumber.sid) {
          continue;
        }

        utils.logWithContext(correlationId, 'INFO', 'Processing phone number', {
          sid: phoneNumber.sid,
          friendlyName: phoneNumber.friendlyName
        });

        // Store phone number mapping
        await syncHelper.setMapItem(
          syncService,
          'phone-number-mappings',
          phoneNumber.sid,
          { orderId, friendlyName: phoneNumber.friendlyName }
        );

        // Trigger migration if configured
        if (config.enableAutoMigration && config.targetSubaccountSid) {
          try {
            utils.logWithContext(correlationId, 'INFO', 'Triggering migration', {
              phoneSid: phoneNumber.sid,
              targetSubaccount: config.targetSubaccountSid
            });

            await triggerMigration(context, phoneNumber.sid, config.targetSubaccountSid, orderId);

            utils.logWithContext(correlationId, 'INFO', 'Migration completed', {
              phoneSid: phoneNumber.sid
            });
          } catch (error) {
            utils.logWithContext(correlationId, 'ERROR', 'Migration failed', {
              phoneSid: phoneNumber.sid,
              error: error.message
            });

            // Record error but continue processing
            await syncHelper.updateOrderState(syncService, orderId, {
              errors: [
                ...(updatedState.errors || []),
                {
                  type: 'migration',
                  phoneSid: phoneNumber.sid,
                  message: error.message,
                  timestamp: new Date().toISOString()
                }
              ]
            });
          }
        }

        // Trigger configuration if configured
        if (config.enableAutoConfiguration && config.messagingConfig?.smsUrl) {
          try {
            utils.logWithContext(correlationId, 'INFO', 'Triggering configuration', {
              phoneSid: phoneNumber.sid
            });

            await triggerConfiguration(context, phoneNumber.sid, config.messagingConfig, orderId);

            utils.logWithContext(correlationId, 'INFO', 'Configuration completed', {
              phoneSid: phoneNumber.sid
            });
          } catch (error) {
            utils.logWithContext(correlationId, 'ERROR', 'Configuration failed', {
              phoneSid: phoneNumber.sid,
              error: error.message
            });

            // Record error but continue processing
            await syncHelper.updateOrderState(syncService, orderId, {
              errors: [
                ...(updatedState.errors || []),
                {
                  type: 'configuration',
                  phoneSid: phoneNumber.sid,
                  message: error.message,
                  timestamp: new Date().toISOString()
                }
              ]
            });
          }
        }
      }

      // Mark workflow as complete
      await syncHelper.updateOrderState(syncService, orderId, {
        workflowStatus: 'completed'
      });

      utils.logWithContext(correlationId, 'INFO', 'Workflow completed', { orderId });
    }

    // Return success response
    const response = utils.successResponse({
      orderId,
      status: order.status,
      phoneNumbers: phoneNumberSids,
      workflowStatus: updatedState.workflowStatus
    }, 'Webhook processed successfully');

    callback(null, response);

  } catch (error) {
    utils.logWithContext(correlationId, 'ERROR', 'Webhook processing failed', {
      error: error.message,
      stack: error.stack
    });
    callback(null, utils.errorResponse(error));
  }
};

/**
 * Trigger migration workflow
 */
async function triggerMigration(context, phoneNumberSid, targetSubaccountSid, orderId) {
  const twilioClient = context.getTwilioClient();

  // Validate subaccount
  const validation = await twilioHelper.validateSubaccount(twilioClient, targetSubaccountSid);

  if (!validation.valid) {
    throw new Error(`Invalid subaccount: ${validation.error}`);
  }

  // Migrate the number
  await twilioHelper.migrateNumberToSubaccount(twilioClient, phoneNumberSid, targetSubaccountSid);

  // Update order state
  const syncService = syncHelper.getSyncClient(context, twilioClient);
  const currentState = await syncHelper.getDocumentData(syncService, `order-${orderId}`);

  const updatedPhoneNumbers = currentState.phoneNumbers.map(pn => {
    if (pn.sid === phoneNumberSid) {
      return { ...pn, migratedAt: new Date().toISOString() };
    }
    return pn;
  });

  await syncHelper.updateOrderState(syncService, orderId, {
    phoneNumbers: updatedPhoneNumbers
  });
}

/**
 * Trigger configuration workflow
 */
async function triggerConfiguration(context, phoneNumberSid, messagingConfig, orderId) {
  const twilioClient = context.getTwilioClient();

  // Configure messaging
  await twilioHelper.configureMessaging(twilioClient, phoneNumberSid, messagingConfig);

  // Update order state
  const syncService = syncHelper.getSyncClient(context, twilioClient);
  const currentState = await syncHelper.getDocumentData(syncService, `order-${orderId}`);

  const updatedPhoneNumbers = currentState.phoneNumbers.map(pn => {
    if (pn.sid === phoneNumberSid) {
      return { ...pn, configuredAt: new Date().toISOString() };
    }
    return pn;
  });

  await syncHelper.updateOrderState(syncService, orderId, {
    phoneNumbers: updatedPhoneNumbers
  });
}

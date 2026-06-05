/**
 * Retry failed workflow steps
 *
 * POST /retry-workflow
 *
 * Body:
 * {
 *   "orderId": "HOxxxxxxxx",
 *   "steps": ["migration", "configuration"]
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
    const body = utils.parseRequestBody(event);
    utils.validateRequired(body, ['orderId']);

    const { orderId, steps = ['migration', 'configuration'] } = body;

    utils.logWithContext(correlationId, 'INFO', 'Retrying workflow', { orderId, steps });

    const twilioClient = context.getTwilioClient();
    const syncService = syncHelper.getSyncClient(context, twilioClient);

    // Get order state
    const orderState = await syncHelper.getDocumentData(syncService, `order-${orderId}`);

    if (!orderState) {
      return callback(null, utils.errorResponse('Order not found', 404));
    }

    // Get configuration
    const config = await configHelper.getMergedConfig(syncService, orderId);

    const results = {
      orderId,
      retried: [],
      errors: []
    };

    // Process each phone number
    for (const phoneNumber of orderState.phoneNumbers) {
      if (!phoneNumber.sid) {
        continue;
      }

      // Retry migration if requested and not already migrated
      if (steps.includes('migration') && !phoneNumber.migratedAt && config.targetSubaccountSid) {
        try {
          utils.logWithContext(correlationId, 'INFO', 'Retrying migration', {
            phoneSid: phoneNumber.sid
          });

          await twilioHelper.migrateNumberToSubaccount(
            twilioClient,
            phoneNumber.sid,
            config.targetSubaccountSid
          );

          // Update state
          await updatePhoneNumberState(syncService, orderId, phoneNumber.sid, {
            migratedAt: new Date().toISOString()
          });

          results.retried.push({
            step: 'migration',
            phoneSid: phoneNumber.sid,
            success: true
          });

        } catch (error) {
          results.errors.push({
            step: 'migration',
            phoneSid: phoneNumber.sid,
            error: error.message
          });
        }
      }

      // Retry configuration if requested and not already configured
      if (steps.includes('configuration') && !phoneNumber.configuredAt && config.messagingConfig?.smsUrl) {
        try {
          utils.logWithContext(correlationId, 'INFO', 'Retrying configuration', {
            phoneSid: phoneNumber.sid
          });

          await twilioHelper.configureMessaging(
            twilioClient,
            phoneNumber.sid,
            config.messagingConfig
          );

          // Update state
          await updatePhoneNumberState(syncService, orderId, phoneNumber.sid, {
            configuredAt: new Date().toISOString()
          });

          results.retried.push({
            step: 'configuration',
            phoneSid: phoneNumber.sid,
            success: true
          });

        } catch (error) {
          results.errors.push({
            step: 'configuration',
            phoneSid: phoneNumber.sid,
            error: error.message
          });
        }
      }
    }

    utils.logWithContext(correlationId, 'INFO', 'Workflow retry completed', {
      orderId,
      retriedCount: results.retried.length,
      errorCount: results.errors.length
    });

    const response = utils.successResponse(results, 'Workflow retry completed');

    callback(null, response);

  } catch (error) {
    utils.logWithContext(correlationId, 'ERROR', 'Failed to retry workflow', {
      error: error.message
    });
    callback(null, utils.errorResponse(error));
  }
};

/**
 * Helper to update phone number state
 */
async function updatePhoneNumberState(syncService, orderId, phoneSid, updates) {
  const currentState = await syncHelper.getDocumentData(syncService, `order-${orderId}`);

  const updatedPhoneNumbers = currentState.phoneNumbers.map(pn => {
    if (pn.sid === phoneSid) {
      return { ...pn, ...updates };
    }
    return pn;
  });

  await syncHelper.updateOrderState(syncService, orderId, {
    phoneNumbers: updatedPhoneNumbers
  });
}

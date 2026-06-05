/**
 * Update order-specific configuration
 *
 * PATCH /update-order-config
 *
 * Body:
 * {
 *   "orderId": "HOxxxxxxxx",
 *   "config": {...}
 * }
 */

const utils = require(Runtime.getAssets()['/utils.js'].path);
const authHelper = require(Runtime.getAssets()['/auth-helper.js'].path);
const syncHelper = require(Runtime.getAssets()['/sync-helper.js'].path);
const configHelper = require(Runtime.getAssets()['/config-helper.js'].path);

exports.handler = async function(context, event, callback) {
  // Check authentication
  const authError = authHelper.requireAuth(context, event);
  if (authError) {
    return callback(null, authError);
  }

  const correlationId = utils.generateCorrelationId();

  try {
    utils.logWithContext(correlationId, 'INFO', 'Updating order config');

    const body = utils.parseRequestBody(event);
    utils.validateRequired(body, ['orderId', 'config']);

    const { orderId, config } = body;

    // Validate configuration
    const validation = configHelper.validateConfig(config);

    if (!validation.valid) {
      return callback(null, utils.errorResponse(`Invalid configuration: ${validation.errors.join(', ')}`, 400));
    }

    const twilioClient = context.getTwilioClient();
    const syncService = syncHelper.getSyncClient(context, twilioClient);

    await configHelper.setOrderConfig(syncService, orderId, config);

    utils.logWithContext(correlationId, 'INFO', 'Order config updated', { orderId });

    const response = utils.successResponse({
      orderId,
      config
    }, 'Order configuration updated successfully');

    callback(null, response);

  } catch (error) {
    utils.logWithContext(correlationId, 'ERROR', 'Failed to update order config', {
      error: error.message
    });
    callback(null, utils.errorResponse(error));
  }
};

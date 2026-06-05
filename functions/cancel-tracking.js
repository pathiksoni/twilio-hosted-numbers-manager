/**
 * Cancel order tracking
 *
 * DELETE /cancel-tracking?orderId=HOxxxxxxxx
 */

const utils = require(Runtime.getAssets()['/utils.js'].path);
const authHelper = require(Runtime.getAssets()['/auth-helper.js'].path);
const syncHelper = require(Runtime.getAssets()['/sync-helper.js'].path);

exports.handler = async function(context, event, callback) {
  // Check authentication
  const authError = authHelper.requireAuth(context, event);
  if (authError) {
    return callback(null, authError);
  }

  const correlationId = utils.generateCorrelationId();

  try {
    const { orderId } = event;

    if (!orderId) {
      return callback(null, utils.errorResponse('Missing orderId parameter', 400));
    }

    utils.logWithContext(correlationId, 'INFO', 'Canceling tracking', { orderId });

    const twilioClient = context.getTwilioClient();
    const syncService = syncHelper.getSyncClient(context, twilioClient);

    // Update order status to cancelled
    await syncHelper.updateOrderState(syncService, orderId, {
      workflowStatus: 'cancelled',
      cancelledAt: new Date().toISOString()
    });

    utils.logWithContext(correlationId, 'INFO', 'Tracking cancelled', { orderId });

    const response = utils.successResponse({
      orderId,
      status: 'cancelled'
    }, 'Order tracking cancelled successfully');

    callback(null, response);

  } catch (error) {
    utils.logWithContext(correlationId, 'ERROR', 'Failed to cancel tracking', {
      error: error.message
    });
    callback(null, utils.errorResponse(error));
  }
};

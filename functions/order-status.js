/**
 * Get order status and details
 *
 * GET /order-status?orderId=HOxxxxxxxx
 */

const utils = require(Runtime.getAssets()['/utils.js'].path);
const authHelper = require(Runtime.getAssets()['/auth-helper.js'].path);
const syncHelper = require(Runtime.getAssets()['/sync-helper.js'].path);
const twilioHelper = require(Runtime.getAssets()['/twilio-helper.js'].path);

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

    utils.logWithContext(correlationId, 'INFO', 'Fetching order status', { orderId });

    const twilioClient = context.getTwilioClient();
    const syncService = syncHelper.getSyncClient(context, twilioClient);

    // Get order state from Sync
    const orderState = await syncHelper.getDocumentData(syncService, `order-${orderId}`);

    if (!orderState) {
      return callback(null, utils.errorResponse('Order not found', 404));
    }

    // Fetch latest status from Twilio API
    const twilioOrder = await twilioHelper.getHostedOrderStatus(twilioClient, orderId);

    // Return combined data
    const response = utils.successResponse({
      orderId,
      twilioStatus: {
        status: twilioOrder.status,
        friendlyName: twilioOrder.friendlyName,
        createdAt: twilioOrder.dateCreated,
        updatedAt: twilioOrder.dateUpdated
      },
      workflowState: orderState,
      phoneNumbers: orderState.phoneNumbers
    });

    callback(null, response);

  } catch (error) {
    utils.logWithContext(correlationId, 'ERROR', 'Failed to fetch order status', {
      error: error.message
    });
    callback(null, utils.errorResponse(error));
  }
};

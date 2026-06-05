/**
 * List all tracked orders
 *
 * GET /list-orders?status=tracking&limit=50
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
    const { status, limit = 50 } = event;

    utils.logWithContext(correlationId, 'INFO', 'Listing orders', { status, limit });

    const twilioClient = context.getTwilioClient();
    const syncService = syncHelper.getSyncClient(context, twilioClient);

    // Get active orders from Sync List
    const activeOrders = await syncHelper.listItems(syncService, 'active-orders');

    // Fetch detailed state for each order
    const orders = [];

    for (const item of activeOrders.slice(0, parseInt(limit))) {
      const orderId = item.data.orderId;

      try {
        const orderState = await syncHelper.getDocumentData(syncService, `order-${orderId}`);

        if (orderState && (!status || orderState.workflowStatus === status)) {
          orders.push(orderState);
        }
      } catch (error) {
        utils.logWithContext(correlationId, 'WARN', 'Failed to fetch order', {
          orderId,
          error: error.message
        });
      }
    }

    const response = utils.successResponse({
      count: orders.length,
      orders
    });

    callback(null, response);

  } catch (error) {
    utils.logWithContext(correlationId, 'ERROR', 'Failed to list orders', {
      error: error.message
    });
    callback(null, utils.errorResponse(error));
  }
};

/**
 * Get workflow metrics
 *
 * GET /get-metrics
 * Requires: Basic Auth
 */

const utils = require(Runtime.getAssets()['/utils.js'].path);
const syncHelper = require(Runtime.getAssets()['/sync-helper.js'].path);
const authHelper = require(Runtime.getAssets()['/auth-helper.js'].path);

exports.handler = async function(context, event, callback) {
  // Check authentication
  const authError = authHelper.requireAuth(context, event);
  if (authError) {
    return callback(null, authError);
  }

  const correlationId = utils.generateCorrelationId();

  try {
    utils.logWithContext(correlationId, 'INFO', 'Fetching metrics');

    const twilioClient = context.getTwilioClient();
    const syncService = syncHelper.getSyncClient(context, twilioClient);

    // Get active orders
    const activeOrders = await syncHelper.listItems(syncService, 'active-orders');

    // Get failed orders
    const failedOrders = await syncHelper.listItems(syncService, 'failed-orders');

    // Calculate statistics
    let completedCount = 0;
    let trackingCount = 0;
    let errorCount = 0;
    let migratedCount = 0;
    let configuredCount = 0;

    for (const item of activeOrders) {
      try {
        const orderState = await syncHelper.getDocumentData(syncService, `order-${item.data.orderId}`);

        if (orderState) {
          if (orderState.workflowStatus === 'completed') {
            completedCount++;
          } else if (orderState.workflowStatus === 'tracking') {
            trackingCount++;
          }

          if (orderState.errors && orderState.errors.length > 0) {
            errorCount++;
          }

          // Count migrated and configured numbers
          orderState.phoneNumbers?.forEach(pn => {
            if (pn.migratedAt) migratedCount++;
            if (pn.configuredAt) configuredCount++;
          });
        }
      } catch (error) {
        // Skip invalid orders
      }
    }

    const metrics = {
      totalOrders: activeOrders.length,
      completedOrders: completedCount,
      trackingOrders: trackingCount,
      failedOrders: failedOrders.length,
      ordersWithErrors: errorCount,
      phoneNumbersMigrated: migratedCount,
      phoneNumbersConfigured: configuredCount,
      timestamp: new Date().toISOString()
    };

    const response = utils.successResponse({ metrics });

    callback(null, response);

  } catch (error) {
    utils.logWithContext(correlationId, 'ERROR', 'Failed to fetch metrics', {
      error: error.message
    });
    callback(null, utils.errorResponse(error));
  }
};

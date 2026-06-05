/**
 * Get workflow execution status
 *
 * GET /workflow-status?orderId=HOxxxxxxxx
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

    utils.logWithContext(correlationId, 'INFO', 'Fetching workflow status', { orderId });

    const twilioClient = context.getTwilioClient();
    const syncService = syncHelper.getSyncClient(context, twilioClient);

    const orderState = await syncHelper.getDocumentData(syncService, `order-${orderId}`);

    if (!orderState) {
      return callback(null, utils.errorResponse('Order not found', 404));
    }

    // Calculate workflow progress
    const totalPhoneNumbers = orderState.phoneNumbers.length;
    const migratedCount = orderState.phoneNumbers.filter(pn => pn.migratedAt).length;
    const configuredCount = orderState.phoneNumbers.filter(pn => pn.configuredAt).length;

    const workflowStatus = {
      orderId,
      status: orderState.workflowStatus,
      progress: {
        phoneNumbers: totalPhoneNumbers,
        migrated: migratedCount,
        configured: configuredCount,
        migratedPercent: totalPhoneNumbers > 0 ? Math.round((migratedCount / totalPhoneNumbers) * 100) : 0,
        configuredPercent: totalPhoneNumbers > 0 ? Math.round((configuredCount / totalPhoneNumbers) * 100) : 0
      },
      errors: orderState.errors || [],
      timestamps: {
        createdAt: orderState.createdAt,
        updatedAt: orderState.updatedAt,
        cancelledAt: orderState.cancelledAt
      }
    };

    const response = utils.successResponse(workflowStatus);

    callback(null, response);

  } catch (error) {
    utils.logWithContext(correlationId, 'ERROR', 'Failed to fetch workflow status', {
      error: error.message
    });
    callback(null, utils.errorResponse(error));
  }
};

/**
 * Health check endpoint
 *
 * GET /health-check
 */

const utils = require(Runtime.getAssets()['/utils.js'].path);
const syncHelper = require(Runtime.getAssets()['/sync-helper.js'].path);

exports.handler = async function(context, event, callback) {
  try {
    const twilioClient = context.getTwilioClient();
    let syncStatus = 'unknown';

    // Check Sync connectivity
    try {
      const syncService = syncHelper.getSyncClient(context, twilioClient);
      await syncService.fetch();
      syncStatus = 'connected';
    } catch (error) {
      syncStatus = 'disconnected';
    }

    const response = utils.successResponse({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        sync: syncStatus,
        twilio: 'connected'
      }
    });

    callback(null, response);

  } catch (error) {
    callback(null, utils.errorResponse(error));
  }
};

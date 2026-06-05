/**
 * Get global configuration
 *
 * GET /get-global-config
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
    utils.logWithContext(correlationId, 'INFO', 'Fetching global config');

    const twilioClient = context.getTwilioClient();
    const syncService = syncHelper.getSyncClient(context, twilioClient);

    const config = await configHelper.getGlobalConfig(syncService);

    const response = utils.successResponse({
      config
    });

    callback(null, response);

  } catch (error) {
    utils.logWithContext(correlationId, 'ERROR', 'Failed to fetch global config', {
      error: error.message
    });
    callback(null, utils.errorResponse(error));
  }
};

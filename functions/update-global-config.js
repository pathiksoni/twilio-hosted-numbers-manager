/**
 * Update global configuration
 *
 * POST /update-global-config
 *
 * Body: Configuration updates (will be merged with existing config)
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
    utils.logWithContext(correlationId, 'INFO', 'Updating global config');

    const body = utils.parseRequestBody(event);

    // Validate configuration
    const validation = configHelper.validateConfig(body);

    if (!validation.valid) {
      return callback(null, utils.errorResponse(`Invalid configuration: ${validation.errors.join(', ')}`, 400));
    }

    const twilioClient = context.getTwilioClient();
    const syncService = syncHelper.getSyncClient(context, twilioClient);

    const updatedConfig = await configHelper.updateGlobalConfig(syncService, body);

    utils.logWithContext(correlationId, 'INFO', 'Global config updated');

    const response = utils.successResponse({
      config: updatedConfig
    }, 'Global configuration updated successfully');

    callback(null, response);

  } catch (error) {
    utils.logWithContext(correlationId, 'ERROR', 'Failed to update global config', {
      error: error.message
    });
    callback(null, utils.errorResponse(error));
  }
};

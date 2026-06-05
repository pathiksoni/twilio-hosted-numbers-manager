/**
 * Authentication helper for Basic Auth
 */

/**
 * Validate Basic Auth credentials
 */
function validateBasicAuth(authHeader, context) {
  if (!authHeader || !authHeader.startsWith('Basic ')) {
    return { valid: false, error: 'Missing or invalid Authorization header' };
  }

  try {
    // Extract and decode credentials
    const base64Credentials = authHeader.split(' ')[1];
    const credentials = Buffer.from(base64Credentials, 'base64').toString('utf-8');
    const [username, password] = credentials.split(':');

    // Get configured credentials from environment
    // Priority: DASHBOARD_USERNAME/PASSWORD > ACCOUNT_SID/AUTH_TOKEN
    const validUsername = context.DASHBOARD_USERNAME || context.ACCOUNT_SID;
    const validPassword = context.DASHBOARD_PASSWORD || context.AUTH_TOKEN;

    // Validate
    if (username === validUsername && password === validPassword) {
      return { valid: true, username };
    }

    return { valid: false, error: 'Invalid credentials' };
  } catch (error) {
    return { valid: false, error: 'Invalid Authorization format: ' + error.message };
  }
}

/**
 * Create 401 Unauthorized response
 */
function unauthorizedResponse() {
  const response = new Twilio.Response();
  response.setStatusCode(401);
  response.appendHeader('WWW-Authenticate', 'Basic realm="Hosted Numbers Dashboard"');
  response.appendHeader('Content-Type', 'application/json');
  response.setBody({
    success: false,
    error: 'Authentication required',
    timestamp: new Date().toISOString()
  });
  return response;
}

/**
 * Middleware to check authentication
 * Returns null if authenticated, otherwise returns 401 response
 */
function requireAuth(context, event) {
  // Try different header formats
  let authHeader = event.request?.headers?.authorization ||
                   event.request?.headers?.Authorization ||
                   event.authorization ||
                   event.Authorization;

  const result = validateBasicAuth(authHeader, context);

  if (!result.valid) {
    console.log('Auth failed:', result.error, 'Headers:', JSON.stringify(event.request?.headers || {}));
    return unauthorizedResponse();
  }

  return null; // Auth successful
}

/**
 * Check if endpoint should be public (webhooks)
 */
function isPublicEndpoint(path) {
  const publicPaths = [
    '/webhook-status-callback',
    '/health-check' // Keep health check public for monitoring
  ];

  return publicPaths.some(p => path.includes(p));
}

module.exports = {
  validateBasicAuth,
  unauthorizedResponse,
  requireAuth,
  isPublicEndpoint
};

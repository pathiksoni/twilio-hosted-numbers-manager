# Twilio Hosted Numbers Workflow

Automated workflow system for managing Twilio hosted phone numbers with configurable subaccount migration, messaging configuration, and web dashboard.

## Features

- 🚀 **Create and track** hosted number orders
- 📞 **Automatic phone number SID capture** via webhooks
- 🔄 **Configurable subaccount migration** 
- 📨 **Automated messaging URL configuration**
- ⚙️ **Global and order-specific configuration** support
- 📊 **Real-time status tracking** with Twilio Sync
- 🖥️ **Web Dashboard** with modern UI
- 🔐 **Basic Authentication** for API security
- 📈 **Metrics and monitoring** built-in

## Quick Start

### Automated Deployment

```bash
./deploy.sh AC<your-account-sid> <your-auth-token>
```

The deploy script automatically:
- ✅ Checks prerequisites (Node.js 18+, Twilio CLI)
- ✅ Creates Sync Service
- ✅ Installs dependencies
- ✅ Initializes Sync resources
- ✅ Deploys to Twilio Serverless
- ✅ Provides your dashboard URL

**Time to deploy**: ~3-5 minutes

See [DEPLOY_GUIDE.md](DEPLOY_GUIDE.md) for detailed deployment instructions.

## Dashboard Access

After deployment, access your dashboard at:

```
https://your-service-domain.twil.io/index.html
```

**Login with your Twilio credentials:**
- **Username**: Your Twilio Account SID
- **Password**: Your Twilio Auth Token

### Dashboard Features

- **📊 Metrics Overview** - Total orders, completed, tracking, migrated
- **📋 Orders Management** - View and monitor all active orders
- **➕ Create Orders** - Web form to create new hosted number orders
- **⚙️ Configuration** - Manage global settings and defaults
- **🔄 Auto-refresh** - Metrics update every 30 seconds

## Prerequisites

- Node.js 18+
- Twilio Account with Hosted Numbers capability
- Twilio CLI: `npm install -g twilio-cli`
- Twilio Serverless Plugin: `twilio plugins:install @twilio-labs/plugin-serverless`

## Manual Setup

If not using the automated deploy script:

### 1. Install Dependencies

```bash
npm install
```

### 2. Create Twilio Sync Service

```bash
twilio api:sync:v1:services:create --friendly-name "hosted-numbers-workflow"
# Copy the Service SID (starts with IS...)
```

### 3. Configure Environment Variables

```bash
cp .env.example .env
# Edit .env with your credentials
```

### 4. Initialize Sync Resources

```bash
node scripts/init-sync.js
```

### 5. Deploy

```bash
twilio serverless:deploy
```

### 6. Add Environment Variables in Twilio Console

1. Go to Functions & Assets → Your Service → Environment Variables
2. Add these variables:
   - `ACCOUNT_SID` - Your Twilio Account SID
   - `AUTH_TOKEN` - Your Twilio Auth Token
   - `SYNC_SERVICE_SID` - From step 2
   - `WEBHOOK_BASE_URL` - Your deployment URL
3. Click "Deploy All"

## API Endpoints

### 🔒 Protected Endpoints (Require Basic Auth)

#### Order Management

- `POST /create-order` - Create new hosted order and start tracking
- `GET /list-orders` - List all tracked orders
- `GET /order-status?orderId=HO...` - Get specific order status
- `DELETE /cancel-tracking?orderId=HO...` - Cancel order tracking

#### Configuration

- `GET /get-global-config` - Retrieve global configuration
- `POST /update-global-config` - Update global configuration
- `PATCH /update-order-config` - Update order-specific configuration

#### Workflow Management

- `GET /workflow-status?orderId=HO...` - Get workflow execution status
- `POST /retry-workflow` - Retry failed workflow steps

#### System

- `GET /get-metrics` - Retrieve workflow metrics

### 🌐 Public Endpoints (No Auth Required)

- `POST /webhook-status-callback` - Twilio status callback handler (signature validated)
- `GET /health-check` - Service health status

### 🖥️ Dashboard

- `GET /index.html` - Web dashboard (login required)

## Authentication

All API endpoints (except webhooks and health check) require **Basic Authentication**:

```bash
curl -u "ACxxxxx:your_auth_token" https://your-service.twil.io/get-metrics
```

For detailed authentication setup, see [AUTH_SETUP.md](AUTH_SETUP.md).

## Configuration

### Global Configuration

Stored in Sync Map `global-config`:

```json
{
  "targetSubaccountSid": "ACxxxxxxxx",
  "messagingConfig": {
    "smsUrl": "https://example.com/sms",
    "smsMethod": "POST",
    "smsFallbackUrl": "https://example.com/sms/fallback",
    "statusCallback": "https://example.com/sms/status"
  },
  "webhookConfig": {
    "statusCallbackUrl": "https://your-service.twil.io/webhook-status-callback",
    "statusCallbackMethod": "POST"
  },
  "enableAutoMigration": true,
  "enableAutoConfiguration": true
}
```

### Order-Specific Configuration

Override global settings per order:

```json
{
  "orderId": "HOxxxxxxxx",
  "config": {
    "targetSubaccountSid": "ACyyyyyyyy",
    "messagingConfig": {
      "smsUrl": "https://custom.com/sms"
    }
  }
}
```

## Usage Examples

### Via Dashboard

1. Open `https://your-service.twil.io/index.html`
2. Login with Twilio credentials
3. Navigate to "Create Order" tab
4. Fill in the form and submit

### Via API with Authentication

#### Create a Hosted Order

```bash
curl -X POST https://your-service.twil.io/create-order \
  -u "ACxxxxx:your_auth_token" \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+15555551234",
    "addressSid": "ADxxxxxxxx",
    "email": "user@example.com",
    "config": {
      "targetSubaccountSid": "ACxxxxxxxx"
    }
  }'
```

#### Check Order Status

```bash
curl -u "ACxxxxx:your_auth_token" \
  https://your-service.twil.io/order-status?orderId=HOxxxxxxxx
```

#### List All Orders

```bash
curl -u "ACxxxxx:your_auth_token" \
  https://your-service.twil.io/list-orders
```

#### Update Global Configuration

```bash
curl -X POST https://your-service.twil.io/update-global-config \
  -u "ACxxxxx:your_auth_token" \
  -H "Content-Type: application/json" \
  -d '{
    "targetSubaccountSid": "ACxxxxxxxx",
    "enableAutoMigration": true,
    "messagingConfig": {
      "smsUrl": "https://your-app.com/sms"
    }
  }'
```

#### Get Metrics

```bash
curl -u "ACxxxxx:your_auth_token" \
  https://your-service.twil.io/get-metrics
```

## Workflow

```
1. Create Order → Hosted order created with status callback URL
   ↓
2. Track Status → Webhook receives status updates from Twilio
   ↓
3. Capture SID → Phone number SID extracted when provisioned
   ↓
4. Migrate → Number moved to target subaccount (if configured)
   ↓
5. Configure → Messaging URLs applied to phone number
   ↓
6. Complete → Workflow marked complete, metrics updated
```

## Project Structure

```
/functions (12 serverless functions)
  /create-order.js              - Create hosted order
  /webhook-status-callback.js   - Process Twilio webhooks
  /list-orders.js               - List all orders
  /order-status.js              - Get order details
  /workflow-status.js           - Get workflow status
  /update-global-config.js      - Update global config
  /get-global-config.js         - Get global config
  /update-order-config.js       - Update order config
  /retry-workflow.js            - Retry failed workflow
  /cancel-tracking.js           - Cancel tracking
  /health-check.js              - Health check endpoint
  /get-metrics.js               - Get metrics

/assets (Private helper modules + Dashboard)
  /index.html                   - Web dashboard (NEW)
  /auth-helper.private.js       - Authentication helper (NEW)
  /default-config.private.json  - Default configuration
  /sync-helper.private.js       - Sync operations helper
  /twilio-helper.private.js     - Twilio API helper
  /config-helper.private.js     - Configuration helper
  /utils.private.js             - Utility functions

/scripts
  /init-sync.js                 - Initialize Sync resources
  /add-auth.sh                  - Add auth to endpoints (NEW)
  /test-workflow.js             - Test all endpoints
  /create-test-order.js         - Create test order
```

## Monitoring

### Dashboard Metrics

View real-time metrics in the web dashboard:
- Total orders created
- Completed orders
- Orders currently tracking
- Phone numbers migrated
- Phone numbers configured

### Twilio Console

- **Twilio Debugger**: View all function invocations and errors
- **Sync Dashboard**: Monitor order state in real-time
- **Function Logs**: Detailed execution logs

### API Monitoring

```bash
# Get comprehensive metrics
curl -u "ACxxxxx:token" https://your-service.twil.io/get-metrics

# Check service health
curl https://your-service.twil.io/health-check
```

## Troubleshooting

### Dashboard Won't Load

1. Ensure you added environment variables to Twilio Console
2. Clicked "Deploy All" after adding variables
3. Wait 30 seconds for deployment
4. Clear browser cache or try incognito mode

### Authentication Fails

1. Verify environment variables `ACCOUNT_SID` and `AUTH_TOKEN` are set
2. Use Account SID (starts with `AC`) as username
3. Use Auth Token (32 characters) as password
4. Check Twilio Console for correct credentials

### Webhooks Not Received

1. Verify `WEBHOOK_BASE_URL` is set in environment variables
2. Check Twilio Debugger for webhook delivery attempts
3. Validate webhook signature is being accepted

### Order Not Progressing

1. Check order status in dashboard or via `/order-status`
2. Review function logs in Twilio Debugger
3. Verify hosted order status in Twilio Console
4. Check for errors in order's error array

### Migration Failures

1. Verify target subaccount SID is valid
2. Check subaccount exists and is active
3. Review migration errors in order details
4. Use `/retry-workflow` to retry

For more troubleshooting, see [AUTH_SETUP.md](AUTH_SETUP.md#-troubleshooting).

## Security

- ✅ **HTTPS Only** - All traffic encrypted
- ✅ **Basic Authentication** - API endpoints protected
- ✅ **Webhook Signature Validation** - Twilio webhooks verified
- ✅ **Environment Variables** - Credentials encrypted at rest
- ✅ **No Hardcoded Secrets** - All credentials via environment
- ✅ **Secure by Default** - Twilio Serverless security built-in

### Security Best Practices

1. **Never commit credentials** to version control (`.env` is in `.gitignore`)
2. **Never share** your Auth Token publicly
3. **Rotate credentials** regularly via Twilio Console
4. **Use custom credentials** with `DASHBOARD_USERNAME` and `DASHBOARD_PASSWORD` environment variables
5. **Monitor access** via Twilio Debugger
6. **Review logs** regularly for suspicious activity
7. **Follow GitHub security guidelines** in [SECURITY.md](SECURITY.md)

**⚠️ Important**: Before pushing to GitHub, review [SECURITY.md](SECURITY.md) to ensure no sensitive data is committed.

## Documentation

- **[GETTING_STARTED.md](GETTING_STARTED.md)** - 5-minute quick start guide
- **[QUICKSTART.md](QUICKSTART.md)** - Detailed setup instructions
- **[DEPLOY_GUIDE.md](DEPLOY_GUIDE.md)** - Deployment script documentation
- **[DESIGN.md](DESIGN.md)** - System architecture and design
- **[AUTH_SETUP.md](AUTH_SETUP.md)** - Authentication setup guide
- **[SECURITY.md](SECURITY.md)** - Security guidelines and best practices
- **[DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)** - Production deployment checklist
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - Feature overview

## Cost Estimate

### Twilio Serverless
- Free: 10,000 invocations/month
- After: $0.0001 per invocation

### Twilio Sync
- Storage: $0.50/GB/month
- Operations: $0.10/million operations

### Example: 100 Orders/Month
- Function calls: ~1,000 invocations = **Free**
- Sync storage: < 10MB = **< $0.01**
- Sync operations: ~10,000 ops = **< $0.01**
- **Total: < $1/month**

*Plus standard Twilio hosted number rates*

## Support

- **Issues**: Report bugs via GitHub Issues
- **Twilio Docs**: https://www.twilio.com/docs/serverless
- **Sync Docs**: https://www.twilio.com/docs/sync
- **Console**: https://console.twilio.com

## License

MIT

---

**Built with Twilio Serverless** 🚀  
**Production-ready with dashboard and authentication** ✅  
**Deploy in < 5 minutes** ⚡

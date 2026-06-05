# Quick Start Guide

Get your Twilio Hosted Numbers Workflow up and running in minutes.

## Prerequisites

- Node.js 18 or higher
- Twilio Account with Hosted Numbers capability
- Twilio CLI: `npm install -g twilio-cli`
- Twilio Serverless Plugin: `twilio plugins:install @twilio-labs/plugin-serverless`

## Step 1: Clone and Install

```bash
cd hosted_numbers_process
npm install
```

## Step 2: Create Twilio Sync Service

```bash
# Login to Twilio CLI
twilio login

# Create Sync Service
twilio api:sync:v1:services:create --friendly-name "hosted-numbers-workflow"
```

**Save the Service SID** (starts with `IS...`)

## Step 3: Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and add:

```
ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
AUTH_TOKEN=your_auth_token
SYNC_SERVICE_SID=ISxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TARGET_SUBACCOUNT_SID=ACyyyyyyyyyyyyyyyyyyyyyyyyyyyy  # Optional
API_KEY=your-secure-api-key
WEBHOOK_BASE_URL=https://your-service.twil.io  # Update after deployment
```

## Step 4: Initialize Sync Resources

```bash
node scripts/init-sync.js
```

This creates:
- Sync Maps for configuration and mappings
- Sync Lists for order tracking
- Default global configuration

## Step 5: Test Locally

```bash
npm start
```

Your functions are now available at `http://localhost:3000`

Test the setup:

```bash
node scripts/test-workflow.js
```

## Step 6: Deploy to Twilio

```bash
twilio serverless:deploy
```

**Important:** Copy your deployment URL (e.g., `https://your-service-name.twil.io`)

## Step 7: Update Webhook URL

Update your `.env` and redeploy:

```
WEBHOOK_BASE_URL=https://your-service-name.twil.io
```

Or update via Twilio Console:
1. Go to Functions & Assets > Services > Your Service
2. Click "Environment Variables"
3. Add/Update `WEBHOOK_BASE_URL`

## Step 8: Configure Global Settings

Update the global configuration with your defaults:

```bash
curl -X POST https://your-service.twil.io/update-global-config \
  -H "Content-Type: application/json" \
  -d '{
    "targetSubaccountSid": "ACyyyyyyyy",
    "messagingConfig": {
      "smsUrl": "https://your-app.com/sms",
      "smsMethod": "POST"
    },
    "webhookConfig": {
      "statusCallbackUrl": "https://your-service.twil.io/webhook-status-callback"
    },
    "enableAutoMigration": true,
    "enableAutoConfiguration": true
  }'
```

## Step 9: Create Your First Order

```bash
node scripts/create-test-order.js +15555551234 ADxxxxxxxx your@email.com
```

Or via API:

```bash
curl -X POST https://your-service.twil.io/create-order \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+15555551234",
    "addressSid": "ADxxxxxxxx",
    "email": "your@email.com",
    "smsCapable": true
  }'
```

## Step 10: Monitor the Workflow

Check order status:

```bash
curl "https://your-service.twil.io/order-status?orderId=HOxxxxxxxx"
```

Check workflow progress:

```bash
curl "https://your-service.twil.io/workflow-status?orderId=HOxxxxxxxx"
```

View metrics:

```bash
curl "https://your-service.twil.io/get-metrics"
```

## Workflow Overview

```
1. Create Order
   ↓
2. Twilio processes LOA
   ↓
3. Webhook receives status update
   ↓
4. Phone Number SID captured
   ↓
5. Auto-migrate to subaccount (if configured)
   ↓
6. Auto-configure messaging URLs (if configured)
   ↓
7. Workflow complete
```

## Key Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/create-order` | POST | Create new hosted order |
| `/order-status` | GET | Get order details |
| `/list-orders` | GET | List all orders |
| `/workflow-status` | GET | Get workflow progress |
| `/webhook-status-callback` | POST | Twilio webhook handler |
| `/update-global-config` | POST | Update global config |
| `/get-global-config` | GET | Get global config |
| `/retry-workflow` | POST | Retry failed steps |
| `/health-check` | GET | Service health |
| `/get-metrics` | GET | Workflow metrics |

## Configuration Options

### Global Configuration

Applied to all orders unless overridden:

```json
{
  "targetSubaccountSid": "ACxxxxxxxx",
  "messagingConfig": {
    "smsUrl": "https://example.com/sms",
    "smsMethod": "POST",
    "smsFallbackUrl": "https://example.com/fallback",
    "statusCallback": "https://example.com/status"
  },
  "enableAutoMigration": true,
  "enableAutoConfiguration": true
}
```

### Order-Specific Configuration

Override global settings per order:

```bash
curl -X POST https://your-service.twil.io/create-order \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+15555551234",
    "addressSid": "ADxxxxxxxx",
    "email": "your@email.com",
    "config": {
      "targetSubaccountSid": "ACyyyyyyyy",
      "messagingConfig": {
        "smsUrl": "https://custom.com/sms"
      }
    }
  }'
```

## Troubleshooting

### Webhooks Not Received

1. Verify `WEBHOOK_BASE_URL` is correct
2. Check Twilio Debugger for webhook attempts
3. Ensure hosted order was created with callback URL

```bash
curl "https://your-service.twil.io/order-status?orderId=HOxxxxxxxx"
# Check if webhookConfigured is true
```

### Order Stuck in Tracking

1. Check order status in Twilio Console
2. Manually fetch latest status:

```bash
curl "https://your-service.twil.io/order-status?orderId=HOxxxxxxxx"
```

3. Check for errors in order state

### Migration Failed

1. Verify subaccount SID is correct
2. Check subaccount has hosted numbers capability
3. Retry migration:

```bash
curl -X POST https://your-service.twil.io/retry-workflow \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "HOxxxxxxxx",
    "steps": ["migration"]
  }'
```

## Monitoring

### Twilio Debugger

View all function invocations:
1. Go to Twilio Console > Monitor > Debugger
2. Filter by your service name
3. View logs and errors

### Sync Dashboard

Monitor order state:
1. Go to Twilio Console > Sync > Services
2. Open your Sync Service
3. View Documents, Maps, and Lists

### Custom Metrics

```bash
curl "https://your-service.twil.io/get-metrics"
```

Returns:
- Total orders
- Completed orders
- Failed orders
- Numbers migrated
- Numbers configured

## Next Steps

1. **Customize Configuration**: Update global settings for your use case
2. **Integrate**: Call the API from your application
3. **Monitor**: Set up alerts for failed workflows
4. **Scale**: The serverless architecture handles high volume automatically

## Support

- Documentation: See [README.md](README.md) and [DESIGN.md](DESIGN.md)
- Twilio Console: Monitor in real-time
- Logs: Check Twilio Debugger and function logs

## Common Use Cases

### Use Case 1: Bulk Porting

```bash
# Create multiple orders
for number in "+15551234567" "+15551234568" "+15551234569"; do
  curl -X POST https://your-service.twil.io/create-order \
    -H "Content-Type: application/json" \
    -d "{
      \"phoneNumber\": \"$number\",
      \"addressSid\": \"ADxxxxxxxx\",
      \"email\": \"your@email.com\"
    }"
done

# Monitor all orders
curl "https://your-service.twil.io/list-orders"
```

### Use Case 2: Per-Customer Subaccounts

```bash
# Create order with customer-specific subaccount
curl -X POST https://your-service.twil.io/create-order \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+15555551234",
    "addressSid": "ADxxxxxxxx",
    "email": "customer@example.com",
    "config": {
      "targetSubaccountSid": "ACcustomer123",
      "messagingConfig": {
        "smsUrl": "https://app.com/customer123/sms"
      }
    }
  }'
```

### Use Case 3: Manual Approval Workflow

```bash
# Disable auto-migration
curl -X POST https://your-service.twil.io/update-global-config \
  -H "Content-Type: application/json" \
  -d '{
    "enableAutoMigration": false
  }'

# Create order
curl -X POST https://your-service.twil.io/create-order ...

# Later, after approval, retry migration
curl -X POST https://your-service.twil.io/retry-workflow \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "HOxxxxxxxx",
    "steps": ["migration", "configuration"]
  }'
```

## Ready to Go!

Your Twilio Hosted Numbers Workflow is now fully operational. Create your first order and watch the automation in action!

```bash
node scripts/create-test-order.js +15555551234 ADxxxxxxxx your@email.com
```

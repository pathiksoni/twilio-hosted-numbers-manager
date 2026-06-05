# Twilio Hosted Numbers Workflow - Design Document

## Overview
A workflow automation system for managing Twilio hosted phone numbers, including order creation, status tracking, subaccount migration, and messaging configuration.

## Goals
1. Automate the hosted number ordering process
2. Track hosted order status until completion
3. Automatically move numbers to designated subaccounts
4. Configure messaging URLs for hosted numbers
5. Support both per-order and global configuration patterns

## Architecture

### Core Components

#### 1. Configuration Manager
**Purpose:** Manage workflow configurations at global and order-specific levels

**Configuration Schema:**
```json
{
  "global": {
    "targetSubaccountSid": "AC...",
    "messagingConfig": {
      "smsUrl": "https://example.com/sms",
      "smsMethod": "POST",
      "smsFallbackUrl": "https://example.com/sms/fallback",
      "smsFallbackMethod": "POST",
      "statusCallback": "https://example.com/sms/status"
    },
    "webhookConfig": {
      "statusCallbackUrl": "https://example.com/webhooks/twilio/status",
      "statusCallbackMethod": "POST"
    },
    "pollingInterval": 30000,
    "maxPollingAttempts": 100,
    "useWebhooks": true
  },
  "orderConfigs": {
    "HO...": {
      "targetSubaccountSid": "AC...",
      "messagingConfig": {
        "smsUrl": "https://custom.com/sms"
      }
    }
  }
}
```

**Priority:** Order-specific config overrides global config

#### 2. Hosted Order Manager
**Purpose:** Create and track hosted number orders

**Responsibilities:**
- Create hosted orders via Twilio API
- Store order metadata (order SID, status, phone numbers)
- Validate order parameters before submission

**API Methods:**
- `createHostedOrder(params)` - Create new hosted order
- `getOrderStatus(orderSid)` - Get current order status
- `listOrders(filters)` - List all tracked orders

#### 3. Status Tracker
**Purpose:** Track hosted orders until phone number SIDs are generated

**Responsibilities:**
- Poll order status at configurable intervals (fallback mechanism)
- Process webhook status callbacks from Twilio (primary mechanism)
- Detect when phone number SIDs are available in order response
- Extract and store phone number SIDs once provisioned
- Trigger downstream workflows when numbers are ready
- Handle timeout and error scenarios

**Tracking Strategy:**
- **Primary:** Webhook-based status updates (real-time)
- **Fallback:** External cron job or scheduled task to poll orders
  - Note: Twilio Functions don't support background jobs
  - Options: External cron service (GitHub Actions, etc.) or polling via separate service
  - Alternative: Rely solely on webhooks (recommended)
- Event-driven callbacks when status changes
- Support for multiple concurrent order tracking

**Phone Number SID Capture:**
- Monitor `phone_number_sid` field in hosted order item responses
- Update order state when SID becomes available
- Trigger migration workflow once SID is captured

**Status Flow:**
```
pending-loa → loa-received → verification-in-progress → 
verification-complete → provisioning → completed
(phone_number_sid becomes available during provisioning/completed)
```

**API Methods:**
- `processWebhook(orderSid, statusUpdate)` - Handle Twilio webhook
- `extractPhoneNumberSids(orderSid)` - Get SIDs from order items
- `pollOrderStatus(orderSid)` - Manual status check (fallback)

#### 4. Subaccount Migrator
**Purpose:** Move phone numbers to target subaccounts

**Responsibilities:**
- Transfer phone number ownership to subaccount using Twilio API
- Validate subaccount exists
- Handle migration errors gracefully
- Log migration history

**API Methods:**
- `migrateNumber(phoneSid, targetSubaccountSid)` - Move number
- `validateSubaccount(subaccountSid)` - Pre-flight check
- `rollbackMigration(phoneSid, sourceAccountSid)` - Undo migration

#### 5. Messaging Configurator
**Purpose:** Configure messaging URLs for phone numbers

**Responsibilities:**
- Update SMS webhook URLs and methods
- Configure fallback URLs
- Set status callback URLs
- Validate URL accessibility before applying

**API Methods:**
- `configureMessaging(phoneSid, messagingConfig)` - Apply config
- `validateUrls(messagingConfig)` - Test URL accessibility
- `getMessagingConfig(phoneSid)` - Get current config

#### 6. Webhook Handler
**Purpose:** Receive and process Twilio status callback webhooks

**Responsibilities:**
- Validate incoming webhook signatures from Twilio
- Parse webhook payload and extract status updates
- Update order state based on webhook data
- Extract phone number SIDs from webhook payload when available
- Trigger downstream workflows (migration, configuration)
- Handle duplicate webhook deliveries (idempotency)

**Webhook Events:**
- Hosted order status changes
- Phone number provisioning completion
- LOA document status updates

**API Methods:**
- `handleStatusCallback(req)` - Process Twilio status webhook
- `validateSignature(req)` - Verify Twilio signature
- `handleIdempotency(webhookId)` - Prevent duplicate processing

#### 7. Workflow Orchestrator
**Purpose:** Coordinate the entire workflow from order to configuration

**Workflow Steps:**
1. Create hosted order with configuration and status callback URL
2. Register webhook handler for order status updates
3. Wait for phone number SID generation (via webhook or polling)
4. Extract phone number SID from order items
5. Migrate to subaccount (if configured)
6. Apply messaging configuration
7. Mark workflow as complete
8. Send notifications/callbacks

**Error Handling:**
- Retry logic for transient failures
- Dead letter queue for failed workflows
- Rollback capabilities for partial failures
- Detailed error logging and alerting

### Data Storage (Twilio Sync)

#### Sync Service: `hosted-numbers-workflow`

**Sync Documents** - Individual order state tracking:
- Document name: `order-{orderSid}`
```javascript
{
  orderId: "HO...",
  status: "pending-loa",
  createdAt: "2026-06-03T...",
  updatedAt: "2026-06-03T...",
  phoneNumbers: [
    {
      friendlyName: "+1234567890",
      sid: "PN...", // null until provisioned
      status: "pending",
      migratedAt: null,
      configuredAt: null
    }
  ],
  config: {
    targetSubaccountSid: "AC...",
    messagingConfig: {...}
  },
  workflowStatus: "tracking",
  errors: [],
  attempts: 0
}
```

**Sync Maps** - Key-value lookups:
- Map: `phone-number-mappings` → `{phoneSid: orderId}`
- Map: `order-configs` → `{orderId: config}` (order-specific overrides)
- Map: `global-config` → Global configuration settings

**Sync Lists** - Ordered collections:
- List: `active-orders` → Orders currently being tracked
- List: `failed-orders` → Orders that need manual intervention

#### Configuration Store
- **Primary:** Twilio Sync Map (`global-config`)
- **Override:** Environment variables in Twilio Functions
- **Assets:** Default config JSON file (read-only)

### API Design (Twilio Functions)

#### Function Endpoints
All functions deployed under: `https://your-service-XXXX.twil.io/`

```
/create-order              (POST)   - Create new hosted order + start tracking
/list-orders               (GET)    - List all orders from Sync
/order-status              (GET)    - Get order details by orderId
/update-order-config       (PATCH)  - Update order-specific config
/cancel-tracking           (DELETE) - Stop tracking an order

/update-global-config      (POST)   - Update global configuration (Sync Map)
/get-global-config         (GET)    - Retrieve global config

/workflow-status           (GET)    - Get workflow execution status
/retry-workflow            (POST)   - Manually retry failed workflow steps

/webhook-status-callback   (POST)   - Twilio webhook handler (public)
/process-migration         (POST)   - Internal: migrate number to subaccount
/process-configuration     (POST)   - Internal: configure messaging URLs
```

**Function Types:**
- **Public:** Webhook endpoints (require signature validation)
- **Protected:** API endpoints (require authentication token)
- **Private:** Internal helper functions (only callable by other functions)

**Note:** Webhooks are consolidated into `/webhook-status-callback` function above

### Technology Stack

**Runtime:**
- **Twilio Serverless Functions** (Node.js 18)
- Serverless environment with built-in Twilio SDK

**Dependencies:**
- `twilio` SDK (pre-installed in Twilio Functions)
- `@twilio-labs/serverless-api` for deployment
- Twilio Sync for state management

**Twilio Services Used:**
- **Functions:** Serverless endpoints for API and webhooks
- **Assets:** Static configuration files and utilities
- **Sync:** Real-time state storage for order tracking
  - Sync Documents for order state
  - Sync Maps for phone number mappings
- **Studio:** Optional workflow orchestration (advanced flows)

**Infrastructure:**
- Fully serverless (no servers to manage)
- Auto-scaling built-in
- Environment variables via Twilio Console
- Domain: `https://your-service-XXXX.twil.io`

## Configuration Examples

### Global Configuration
```json
{
  "global": {
    "targetSubaccountSid": "ACxxxxxxxxxxxxx",
    "messagingConfig": {
      "smsUrl": "https://api.example.com/sms/incoming",
      "smsMethod": "POST",
      "statusCallback": "https://api.example.com/sms/status"
    },
    "pollingInterval": 30000,
    "maxPollingAttempts": 100,
    "enableAutoMigration": true,
    "enableAutoConfiguration": true
  }
}
```

### Order-Specific Override
```json
{
  "orderConfigs": {
    "HO123456": {
      "targetSubaccountSid": "ACyyyyyyyyyy",
      "messagingConfig": {
        "smsUrl": "https://custom-endpoint.com/sms"
      },
      "enableAutoMigration": false
    }
  }
}
```

## Workflow Execution Flows

### Flow 1: Fully Automated (Global Config)
1. Create hosted order → Status: `pending-loa`
2. Poll status every 30s
3. Status changes to `completed`
4. Extract phone number SID
5. Migrate to global subaccount
6. Apply global messaging config
7. Mark workflow complete

### Flow 2: Order-Specific Override
1. Create hosted order with custom config
2. Poll status with custom interval (if specified)
3. Status changes to `completed`
4. Extract phone number SID
5. Migrate to order-specific subaccount
6. Apply order-specific messaging config
7. Mark workflow complete

### Flow 3: Manual Migration (Auto-migration disabled)
1. Create hosted order
2. Poll status until complete
3. Extract phone number SID
4. Emit event/notification for manual review
5. Wait for manual migration trigger
6. Apply messaging config after manual migration

## Error Handling & Retry Strategy

### Retry Scenarios
- **Polling timeouts:** Retry with exponential backoff
- **Migration failures:** Retry up to 3 times, then alert
- **Configuration failures:** Retry immediately, then alert
- **Network errors:** Retry with exponential backoff

### Failure Notifications
- Email alerts for critical failures
- Webhook callbacks for workflow failures
- Detailed error logs with context

## Security Considerations

1. **Twilio Serverless Security:**
   - Built-in HTTPS for all functions
   - Environment variables managed via Twilio Console
   - Automatic credential encryption at rest
   - Function-level access controls

2. **Authentication:**
   - **Public Functions:** Validate Twilio webhook signatures using `twilioValidateRequest`
   - **Protected Functions:** Custom API key validation or Twilio Flex token
   - **Private Functions:** Mark as protected, not publicly accessible

3. **Secrets Management:**
   - Store API keys in Twilio Function environment variables
   - Never hardcode credentials in function code
   - Rotate keys via Twilio Console

4. **Sync Security:**
   - ACL rules for Sync resources
   - Service-level access tokens
   - Audit logging for data access

## Monitoring & Observability

### Twilio Debugger
- All function invocations logged automatically
- Error tracking with stack traces
- Request/response logging
- Webhook delivery tracking

### Custom Logging
- Use `console.log()` for function logs (appears in Twilio Debugger)
- Store metrics in Sync Documents for dashboards
- Correlation IDs for request tracking

### Metrics (Stored in Sync)
- Document: `metrics-summary`
  - Orders created per hour
  - Average time from order to completion
  - Migration success rate
  - Configuration success rate
  - Active tracking count

### Monitoring Functions
```
/get-metrics               (GET)    - Retrieve current metrics from Sync
/health-check              (GET)    - Service health status
```

### Alerting
- Twilio Event Streams for error notifications
- Custom webhook for critical failures
- Monitor Function execution timeouts (10 seconds default)

## Testing Strategy

### Local Development
```bash
# Install Twilio Serverless Toolkit
npm install -g twilio-serverless

# Start local development server
twilio serverless:start

# Test functions locally at http://localhost:3000
```

### Unit Tests
- Use Jest or Mocha for function testing
- Mock Twilio SDK calls
- Test configuration merging logic
- Test Sync operations
- Test webhook signature validation

### Integration Tests
- Use Twilio CLI for E2E testing
- Test against Twilio dev environment
- Mock webhook payloads
- Test complete workflows

### Manual Testing
- Create test hosted orders in Twilio Console
- Trigger webhooks with test data
- Validate Sync state updates
- Test error scenarios

## Deployment

### Environment Variables (Twilio Functions)
Configure via Twilio Console or CLI:
```
TWILIO_ACCOUNT_SID=ACxxxxx          # Auto-injected
TWILIO_AUTH_TOKEN=xxxxx             # Auto-injected
TARGET_SUBACCOUNT_SID=ACyyyyy       # Optional: default subaccount
SYNC_SERVICE_SID=ISzzzzzz           # Sync service for state
API_KEY=your-api-key                # For protected endpoints
WEBHOOK_BASE_URL=https://your-service.twil.io  # For callback URLs
```

### Deployment Steps

**Option 1: Twilio CLI**
```bash
# Deploy all functions and assets
twilio serverless:deploy

# Deploy to specific environment
twilio serverless:deploy --environment=production
```

**Option 2: Twilio Console**
1. Navigate to Functions & Assets
2. Create a new Service
3. Upload function files
4. Configure environment variables
5. Deploy

**Option 3: CI/CD Pipeline**
```bash
# In your CI/CD pipeline
npm install -g twilio-serverless
twilio serverless:deploy --force
```

### Project Structure
```
/functions
  /create-order.js
  /webhook-status-callback.js
  /process-migration.js
  /process-configuration.js
  /list-orders.js
  /order-status.js
  /update-global-config.js
  /get-global-config.js
  /workflow-status.js
  /retry-workflow.js
  /health-check.js
  /get-metrics.js
/assets
  /default-config.private.json
  /utils.private.js
  /sync-helper.private.js
  /twilio-helper.private.js
.env
package.json
```

**Note:** `.private.` files are not publicly accessible

## Twilio Serverless Benefits

1. **No Infrastructure Management:** Fully managed, auto-scaling platform
2. **Built-in Twilio SDK:** No need to manage credentials in most cases
3. **Low Latency:** Functions run close to Twilio infrastructure
4. **Cost-Effective:** Pay per execution, no idle server costs
5. **Easy Deployment:** CLI-based deployment in seconds
6. **Integrated Logging:** Twilio Debugger provides request/error tracking
7. **Secure by Default:** HTTPS, encrypted environment variables
8. **Version Control:** Deploy different versions and rollback easily

## Limitations & Considerations

1. **Execution Timeout:** 10 seconds per function execution
   - Long-running tasks should be broken into multiple function calls
   - Migration and configuration should complete within timeout
2. **No Background Jobs:** Cannot run scheduled cron jobs natively
   - Rely on webhooks as primary mechanism
   - Use external services for polling if needed
3. **Cold Starts:** First invocation may have slight delay
4. **Sync Pricing:** Pay per Sync operations and storage
5. **Function Size Limits:** 10MB per function deployment

## Future Enhancements

1. **Twilio Studio Integration:** Visual workflow builder for complex flows
2. **Bulk operations:** Create multiple orders at once
3. **Advanced scheduling:** Schedule order creation for future dates
4. **Audit trail:** Complete history of all changes via Sync
5. **Twilio Flex UI:** Plugin for managing workflows from Flex dashboard
6. **Voice configuration:** Add voice URL configuration support
7. **Number validation:** Pre-validate phone numbers before ordering
8. **Cost tracking:** Track costs per order and subaccount
9. **Multi-account support:** Manage orders across multiple Twilio accounts

## Open Questions

1. Should we support batch order creation in v1?
2. Do we need polling fallback or rely solely on webhooks?
3. Should we support rollback of migrations?
4. What level of logging detail is required for compliance?
5. Should we implement rate limiting for API endpoints?
6. Do we need to support multiple Twilio accounts in one service?

## Timeline Estimate (Twilio Serverless)

- **Phase 1:** Project setup + Sync configuration - 2 days
- **Phase 2:** Core functions (order creation + webhook handler) - 3 days
- **Phase 3:** Migration + configuration functions - 3 days
- **Phase 4:** Configuration management + helper utilities - 2 days
- **Phase 5:** Error handling + retry logic - 2 days
- **Phase 6:** Testing + documentation - 3 days

**Total:** ~3 weeks for complete implementation

**Reduced timeline due to:**
- No infrastructure setup required
- No database schema design/migrations
- Built-in Twilio SDK
- Simplified deployment process

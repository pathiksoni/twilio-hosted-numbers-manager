# Deployment Checklist

Use this checklist to ensure a successful deployment of the Hosted Numbers Workflow.

## Pre-Deployment

### ✅ Environment Setup

- [ ] Node.js 18+ installed
- [ ] Twilio CLI installed (`npm install -g twilio-cli`)
- [ ] Twilio Serverless plugin installed (`twilio plugins:install @twilio-labs/plugin-serverless`)
- [ ] Logged into Twilio CLI (`twilio login`)

### ✅ Twilio Account Verification

- [ ] Hosted Numbers capability enabled on account
- [ ] At least one verified address for hosted orders
- [ ] Target subaccount(s) created (if using subaccount migration)
- [ ] Messaging URLs configured (if using auto-configuration)

### ✅ Project Setup

- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file created from `.env.example`
- [ ] All environment variables populated:
  - [ ] `ACCOUNT_SID`
  - [ ] `AUTH_TOKEN`
  - [ ] `SYNC_SERVICE_SID`
  - [ ] `TARGET_SUBACCOUNT_SID` (optional)
  - [ ] `API_KEY` (for protected endpoints)

### ✅ Sync Service

- [ ] Sync service created (`twilio api:sync:v1:services:create`)
- [ ] Service SID saved in `.env`
- [ ] Sync resources initialized (`node scripts/init-sync.js`)
- [ ] Verified Sync Maps and Lists created (check Twilio Console)

### ✅ Local Testing

- [ ] Local server starts without errors (`npm start`)
- [ ] Health check passes (`curl http://localhost:3000/health-check`)
- [ ] Test workflow script passes (`node scripts/test-workflow.js`)
- [ ] Global config retrieved successfully
- [ ] Metrics endpoint returns data

## Deployment

### ✅ Initial Deployment

```bash
twilio serverless:deploy
```

- [ ] Deployment completes successfully
- [ ] Deployment URL received (e.g., `https://your-service-name.twil.io`)
- [ ] All functions deployed (12 functions)
- [ ] All assets deployed (5 assets)

### ✅ Post-Deployment Configuration

- [ ] Copy deployment URL
- [ ] Update `WEBHOOK_BASE_URL` in Twilio Console:
  1. Go to Functions & Assets > Services > Your Service
  2. Click "Environment Variables"
  3. Add/Update `WEBHOOK_BASE_URL` with deployment URL
  4. Save and wait for environment to restart

### ✅ Deployment Verification

Test each endpoint:

```bash
# Set your deployment URL
export SERVICE_URL="https://your-service-1234.twil.io"

# Test health check
curl "$SERVICE_URL/health-check"
# Expected: {"success":true,"data":{"status":"healthy",...}}

# Test get global config
curl "$SERVICE_URL/get-global-config"
# Expected: {"success":true,"data":{"config":{...}}}

# Test list orders
curl "$SERVICE_URL/list-orders"
# Expected: {"success":true,"data":{"count":0,"orders":[]}}

# Test metrics
curl "$SERVICE_URL/get-metrics"
# Expected: {"success":true,"data":{"metrics":{...}}}
```

- [ ] All test endpoints return success
- [ ] No 404 or 500 errors
- [ ] Response times < 2 seconds

## Configuration

### ✅ Global Configuration

Update global settings via API:

```bash
curl -X POST $SERVICE_URL/update-global-config \
  -H "Content-Type: application/json" \
  -d '{
    "targetSubaccountSid": "ACxxxxxxxx",
    "messagingConfig": {
      "smsUrl": "https://your-app.com/sms",
      "smsMethod": "POST",
      "statusCallback": "https://your-app.com/status"
    },
    "webhookConfig": {
      "statusCallbackUrl": "'$SERVICE_URL'/webhook-status-callback"
    },
    "enableAutoMigration": true,
    "enableAutoConfiguration": true
  }'
```

- [ ] Global config updated successfully
- [ ] Subaccount SID is valid
- [ ] Messaging URLs are reachable
- [ ] Webhook URL points to deployed service

### ✅ Webhook Configuration

- [ ] Status callback URL set to: `https://your-service.twil.io/webhook-status-callback`
- [ ] Webhook signature validation enabled
- [ ] Test webhook with sample payload (see Twilio Debugger)

## Testing in Production

### ✅ Create Test Order

**Option 1: Via Script**
```bash
node scripts/create-test-order.js +15555551234 ADxxxxxxxx test@example.com
```

**Option 2: Via API**
```bash
curl -X POST $SERVICE_URL/create-order \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+15555551234",
    "addressSid": "ADxxxxxxxx",
    "email": "test@example.com",
    "smsCapable": true
  }'
```

- [ ] Order created successfully
- [ ] Order ID returned (starts with `HO`)
- [ ] Order appears in Sync (check Twilio Console)
- [ ] Webhook callback configured

### ✅ Monitor Test Order

```bash
# Check order status
curl "$SERVICE_URL/order-status?orderId=HOxxxxxxxx"

# Check workflow status
curl "$SERVICE_URL/workflow-status?orderId=HOxxxxxxxx"

# List all orders
curl "$SERVICE_URL/list-orders"
```

- [ ] Order status updates correctly
- [ ] Workflow status shows progress
- [ ] Order appears in list

### ✅ Webhook Verification

Monitor webhooks in Twilio Debugger:

- [ ] Webhook received from Twilio
- [ ] Signature validated successfully
- [ ] Order state updated in Sync
- [ ] Phone number SID captured (when available)
- [ ] Migration triggered (if configured)
- [ ] Configuration applied (if configured)

## Monitoring Setup

### ✅ Twilio Console

- [ ] Functions & Assets dashboard bookmarked
- [ ] Debugger configured to filter your service
- [ ] Sync service dashboard bookmarked
- [ ] Error alerts enabled (optional)

### ✅ Metrics Dashboard

Create a simple metrics monitoring script:

```bash
#!/bin/bash
# Save as monitor.sh
while true; do
  clear
  echo "=== Hosted Numbers Workflow Metrics ==="
  curl -s $SERVICE_URL/get-metrics | jq '.data.metrics'
  sleep 30
done
```

- [ ] Metrics script created (optional)
- [ ] Dashboard shows current stats
- [ ] Refresh rate acceptable

### ✅ Alerting (Optional)

Set up alerts for:

- [ ] Failed orders count > threshold
- [ ] Orders with errors > threshold
- [ ] Function execution failures
- [ ] Webhook delivery failures

## Production Readiness

### ✅ Documentation

- [ ] Team trained on workflow
- [ ] API documentation shared
- [ ] Runbook created for common issues
- [ ] Support contacts documented

### ✅ Security

- [ ] API keys rotated from defaults
- [ ] Environment variables secured
- [ ] Webhook signature validation enabled
- [ ] Access controls configured

### ✅ Backup & Recovery

- [ ] Configuration backed up
- [ ] Sync service export capability verified
- [ ] Rollback plan documented
- [ ] Test restore procedure

### ✅ Performance

- [ ] Function execution times < 5 seconds
- [ ] Cold start times acceptable
- [ ] Sync operations within rate limits
- [ ] No timeout errors

## Go-Live

### ✅ Final Checks

- [ ] All tests passing
- [ ] No errors in Twilio Debugger
- [ ] Configuration verified
- [ ] Team notified of deployment
- [ ] Monitoring active

### ✅ Gradual Rollout

1. **Phase 1: Test Orders**
   - [ ] Create 1-2 test orders
   - [ ] Monitor end-to-end workflow
   - [ ] Verify all automations working

2. **Phase 2: Limited Production**
   - [ ] Process 5-10 real orders
   - [ ] Monitor for issues
   - [ ] Verify migrations and configurations

3. **Phase 3: Full Production**
   - [ ] Enable for all orders
   - [ ] Monitor metrics daily
   - [ ] Collect feedback

## Post-Deployment

### ✅ Week 1

- [ ] Daily metrics review
- [ ] Error log analysis
- [ ] Performance tuning if needed
- [ ] User feedback collection

### ✅ Week 2-4

- [ ] Weekly metrics review
- [ ] Configuration adjustments based on usage
- [ ] Documentation updates
- [ ] Feature requests prioritization

### ✅ Ongoing Maintenance

- [ ] Monthly cost review
- [ ] Quarterly configuration audit
- [ ] Regular Sync cleanup (if needed)
- [ ] Twilio SDK updates

## Troubleshooting Quick Reference

### Common Issues

**Issue: Webhooks not received**
```bash
# Check order webhook configuration
curl "$SERVICE_URL/order-status?orderId=HOxxxxxxxx"
# Verify webhookConfigured: true
```

**Issue: Migration failed**
```bash
# Retry migration
curl -X POST $SERVICE_URL/retry-workflow \
  -H "Content-Type: application/json" \
  -d '{"orderId":"HOxxxxxxxx","steps":["migration"]}'
```

**Issue: Configuration failed**
```bash
# Retry configuration
curl -X POST $SERVICE_URL/retry-workflow \
  -H "Content-Type: application/json" \
  -d '{"orderId":"HOxxxxxxxx","steps":["configuration"]}'
```

**Issue: Order stuck**
```bash
# Check Twilio order status directly
twilio api:numbers:v2:hosted-number:hosted-number-orders:fetch --sid HOxxxxxxxx

# Force status update via webhook
curl -X POST "$SERVICE_URL/webhook-status-callback?orderId=HOxxxxxxxx" \
  -H "X-Twilio-Signature: test"
```

## Rollback Plan

If critical issues occur:

1. **Stop new orders**
   ```bash
   # Disable auto-migration and auto-configuration
   curl -X POST $SERVICE_URL/update-global-config \
     -H "Content-Type: application/json" \
     -d '{"enableAutoMigration":false,"enableAutoConfiguration":false}'
   ```

2. **Previous version**
   ```bash
   # Redeploy previous version
   twilio serverless:deploy --override-existing-project
   ```

3. **Manual processing**
   - Process pending orders manually via Twilio Console
   - Use retry endpoint for failed workflows

## Success Criteria

Deployment is successful when:

- [x] All endpoints return 200 status
- [x] Test order completes end-to-end
- [x] Webhooks received and processed
- [x] Phone number SID captured
- [x] Migration completes (if configured)
- [x] Configuration applied (if configured)
- [x] No errors in logs
- [x] Metrics show accurate data
- [x] Team can create orders successfully

---

**Deployment Date**: _______________  
**Deployed By**: _______________  
**Deployment URL**: _______________  
**Notes**: _______________

# Deployment Guide - deploy.sh Script

## Overview

The `deploy.sh` script provides **fully automated deployment** of the Hosted Numbers Workflow to Twilio Serverless.

---

## Features

✅ **Prerequisites Check** - Validates Node.js 18+, npm, Twilio CLI  
✅ **Auto-Install** - Installs Twilio CLI and Serverless plugin if missing  
✅ **Sync Service Creation** - Automatically creates Twilio Sync Service  
✅ **Environment Setup** - Generates .env file with credentials  
✅ **Dependency Installation** - Installs all npm packages  
✅ **Sync Initialization** - Creates maps, lists, and documents  
✅ **Serverless Deployment** - Deploys all functions and assets  
✅ **Testing** - Validates all endpoints  
✅ **Resume Capability** - Resume from last step if deployment fails  

---

## Usage

### Interactive Mode (Recommended for First Time)

```bash
./deploy.sh
```

You'll be prompted for:
- Twilio Account SID
- Twilio Auth Token

### Automated Mode (CI/CD Friendly)

```bash
./deploy.sh ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx your_auth_token_here
```

### Resume from Failed Step

```bash
./deploy.sh --resume
```

---

## Deployment Steps

The script performs 10 automated steps:

### Step 1: Check Prerequisites
- Validates Node.js 18+ installed
- Checks npm version
- Installs Twilio CLI if missing
- Installs Serverless plugin if missing
- Verifies package.json exists

### Step 2: Create Sync Service
- Creates new Twilio Sync Service
- Or uses existing service from .env
- Saves Service SID for later use

### Step 3: Create .env File
- Generates .env with all credentials
- Includes Account SID, Auth Token
- Adds Sync Service SID
- Placeholder for webhook URL (updated after deployment)

### Step 4: Install Dependencies
- Runs `npm install`
- Installs all project dependencies
- Validates installation success

### Step 5: Initialize Sync
- Runs `scripts/init-sync.js`
- Creates Sync Maps:
  - `global-config`
  - `order-configs`
  - `phone-number-mappings`
- Creates Sync Lists:
  - `active-orders`
  - `failed-orders`
- Initializes default configuration

### Step 6: Deploy to Serverless
- Runs `twilio serverless:deploy`
- Deploys all 12 functions
- Deploys all 5 helper assets
- Takes 1-2 minutes

### Step 7: Get Deployment Info
- Extracts deployment domain from `.twiliodeployinfo`
- Format: `your-service-name.twil.io`
- Saves to `.deployment_domain`

### Step 8: Update Environment
- Updates .env with webhook URL
- Prompts to add WEBHOOK_BASE_URL to Twilio Console
- **Important:** Manual step required

### Step 9: Test Endpoints
- Tests `/health-check`
- Tests `/get-global-config`
- Tests `/get-metrics`
- Verifies deployment success

### Step 10: Final Summary
- Displays deployment URL
- Shows quick start commands
- Provides next steps
- Saves deployment info to `DEPLOYMENT_INFO.txt`

---

## Output Files

After successful deployment:

```
.env                    # Environment variables
.deployment_state       # Current step (deleted on success)
.deployment_domain      # Deployment domain
deployment.log          # Detailed logs
DEPLOYMENT_INFO.txt     # Deployment summary
```

---

## Manual Step Required

After deployment, you **must** add the webhook URL to Twilio Console:

1. Go to: https://console.twilio.com/us1/develop/functions/services
2. Click your service (e.g., "hosted-numbers-workflow")
3. Click "Environment Variables"
4. Add new variable:
   - **Key:** `WEBHOOK_BASE_URL`
   - **Value:** `https://your-domain.twil.io` (from deployment output)
5. Click "Deploy All"

This enables webhooks to work properly.

---

## Resume from Failure

If deployment fails at any step:

```bash
./deploy.sh --resume
```

The script will:
1. Load credentials from `.env`
2. Read last completed step from `.deployment_state`
3. Resume from next step
4. Continue to completion

---

## Troubleshooting

### Node.js Version Error

**Problem:** "Node.js 18+ required"

**Solution:**
```bash
# Install via nvm (recommended)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18

# Or download from nodejs.org
open https://nodejs.org/
```

### Twilio CLI Installation Failed

**Problem:** "Failed to install Twilio CLI"

**Solution:**
```bash
# Install manually
npm install -g twilio-cli

# Verify
twilio --version
```

### Serverless Plugin Missing

**Problem:** Plugin not installed

**Solution:**
```bash
twilio plugins:install @twilio-labs/plugin-serverless
```

### Sync Service Creation Failed

**Problem:** "Failed to create Sync Service"

**Possible Causes:**
- Invalid credentials
- Account doesn't have Sync enabled
- Network issues

**Solution:**
1. Verify credentials are correct
2. Check Twilio Console for Sync capability
3. Try creating manually:
   ```bash
   twilio api:sync:v1:services:create --friendly-name "hosted-numbers-workflow"
   ```

### Deployment Failed

**Problem:** "Serverless deployment failed"

**Solution:**
1. Check logs in `deployment.log`
2. Verify all files exist:
   ```bash
   ls -la functions/
   ls -la assets/
   ```
3. Try manual deployment:
   ```bash
   twilio serverless:deploy --override-existing-project
   ```

### Domain Not Found

**Problem:** "Could not auto-detect domain"

**Solution:**
1. Check `.twiliodeployinfo` exists
2. Manually find domain in Twilio Console
3. Enter when prompted
4. Or check:
   ```bash
   cat .twiliodeployinfo | grep domain
   ```

---

## Example Run

```bash
$ ./deploy.sh

════════════════════════════════════════════════════════════════════════════════
  📱 Twilio Hosted Numbers Workflow - Deployment
════════════════════════════════════════════════════════════════════════════════

[14:30:15] Starting deployment process...

? Enter your Twilio Account SID:
ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

? Enter your Twilio Auth Token:
••••••••••••••••••••••••••••••••

✓ Credentials validated

[14:30:20] Step 1/10: Checking prerequisites...

✓ Node.js v18.20.0 (compatible)
✓ npm 10.5.0
✓ Twilio CLI installed
✓ Serverless plugin installed
✓ package.json found

[14:30:25] Step 2/10: Creating Twilio Sync Service...

[14:30:30] Creating new Sync Service...
✓ Sync Service created: ISxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

[14:30:32] Step 3/10: Creating .env file...

✓ .env file created

[14:30:33] Step 4/10: Installing dependencies...

✓ Dependencies installed

[14:30:45] Step 5/10: Initializing Sync resources...

✓ Sync Map exists: global-config
✓ Sync Map exists: order-configs
✓ Sync Map exists: phone-number-mappings
✓ Sync List exists: active-orders
✓ Sync List exists: failed-orders
✓ Initialized global config with defaults
✓ Sync resources initialized

[14:30:50] Step 6/10: Deploying to Twilio Serverless...

⚠ WARNING: This may take 1-2 minutes...

Deploying functions & assets to the Twilio Runtime
✓ Creating 12 Functions
✓ Creating 5 Assets
✓ Deployment successful

✓ Deployed to Twilio Serverless

[14:32:15] Step 7/10: Retrieving deployment information...

[14:32:18] Service SID: ZSxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
✓ Domain: your-service-name.twil.io

[14:32:20] Step 8/10: Updating .env with webhook URL...

✓ Webhook URL configured
⚠ WARNING: Updating Twilio environment variables...
ℹ You'll need to manually add WEBHOOK_BASE_URL to Twilio Console:
ℹ 1. Go to: https://console.twilio.com/us1/develop/functions/services
ℹ 2. Click your service
ℹ 3. Environment Variables → Add
ℹ 4. Key: WEBHOOK_BASE_URL
ℹ 5. Value: https://your-service-name.twil.io

Have you added the WEBHOOK_BASE_URL environment variable? (y/n): y
✓ Environment variable confirmed

[14:32:45] Step 9/10: Testing deployed endpoints...

[14:32:46] Testing health check...
✓ Health check passed
[14:32:47] Testing get global config...
✓ Get global config working
[14:32:48] Testing metrics...
✓ Metrics endpoint working

[14:32:50] Step 10/10: Deployment complete!

════════════════════════════════════════════════════════════════════════════════
  🎉 Deployment Successful!
════════════════════════════════════════════════════════════════════════════════

✓ Service URL: https://your-service-name.twil.io

📋 Quick Start:

1. Verify deployment:
   curl https://your-service-name.twil.io/health-check

2. Update global configuration:
   curl -X POST https://your-service-name.twil.io/update-global-config ...

3. Create your first order:
   curl -X POST https://your-service-name.twil.io/create-order ...

4. Monitor orders:
   curl https://your-service-name.twil.io/list-orders

════════════════════════════════════════════════════════════════════════════════
```

---

## Post-Deployment

After successful deployment:

### 1. Verify Health

```bash
curl https://your-domain.twil.io/health-check
```

### 2. Configure Global Settings

```bash
curl -X POST https://your-domain.twil.io/update-global-config \
  -H "Content-Type: application/json" \
  -d '{
    "targetSubaccountSid": "ACxxxxxxxx",
    "messagingConfig": {
      "smsUrl": "https://your-app.com/sms"
    },
    "enableAutoMigration": true,
    "enableAutoConfiguration": true
  }'
```

### 3. Create Test Order

```bash
curl -X POST https://your-domain.twil.io/create-order \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+15555551234",
    "addressSid": "ADxxxxxxxx",
    "email": "admin@example.com"
  }'
```

### 4. Monitor

```bash
# List orders
curl https://your-domain.twil.io/list-orders

# Get metrics
curl https://your-domain.twil.io/get-metrics

# Check specific order
curl "https://your-domain.twil.io/order-status?orderId=HOxxxxxxxx"
```

---

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Deploy to Twilio

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Deploy
        run: ./deploy.sh ${{ secrets.TWILIO_ACCOUNT_SID }} ${{ secrets.TWILIO_AUTH_TOKEN }}
        env:
          TERM: xterm
```

### Environment Variables

Set these secrets in your CI/CD:
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`

---

## Advanced Options

### Skip Steps (Manual Editing)

If you want to skip certain steps, edit `.deployment_state`:

```bash
# Skip to step 5 (after Sync creation)
echo "5" > .deployment_state
./deploy.sh --resume
```

### Custom Sync Service

If you already have a Sync Service:

```bash
# Edit .env before running
SYNC_SERVICE_SID=ISyourexistingservice
```

### Clean Deployment

Remove all state and start fresh:

```bash
rm -f .deployment_state .deployment_domain deployment.log
./deploy.sh
```

---

## Summary

The `deploy.sh` script provides:

- ✅ **One-Command Deployment** - Just run `./deploy.sh`
- ✅ **Fully Automated** - No manual steps (except webhook URL)
- ✅ **Resume Capable** - Continues from failure point
- ✅ **Well Tested** - Validates each step
- ✅ **CI/CD Ready** - Works in automated environments

**Total Time:** ~3-5 minutes from start to finish

**Next:** See [GETTING_STARTED.md](GETTING_STARTED.md) for post-deployment setup

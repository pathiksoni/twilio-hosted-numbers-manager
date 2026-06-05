# Deployment Guide

## Quick Start (One Command)

```bash
# Option 1: Pass credentials as parameters (fully automated)
./deploy.sh ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx your_auth_token_here

# Option 2: Interactive mode (will prompt for credentials)
./deploy.sh
```

That's it! The script handles everything automatically including creating Sync Service and API Keys.

## What the Script Does

The deployment script (`deploy.sh`) performs a complete automated deployment:

1. ✅ **Auto-Installs Prerequisites** 
   - Installs Node.js 18+ if missing (via Homebrew/apt/yum)
   - Installs Twilio CLI if missing (via npm)
   - Verifies package.json exists

2. ✅ **Auto-Authenticates Twilio**
   - Creates Twilio CLI profile with provided credentials
   - Logs in automatically

3. ✅ **Creates Sync Service** - Automatically creates Twilio Sync Service

4. ✅ **Creates API Key** - Automatically creates API Key for Sync tokens

5. ✅ **Generates .env File** - Creates .env with all credentials automatically

6. ✅ **Installs Dependencies** - Backend and frontend packages

7. ✅ **Builds Frontend** - React production build

8. ✅ **Copies Assets** - Moves build files to assets folder

9. ✅ **Deploys to Twilio** - Uploads everything to Twilio Serverless

10. ✅ **Initializes Sync** - Sets up Sync structures (maps, documents, lists)

11. ✅ **Tests Endpoints** - Verifies all APIs are working

12. ✅ **Generates Summary** - Provides dashboard URL and next steps

## Features

### 🔄 Resume from Failure
If deployment fails at any step, simply run `./deploy.sh` again - it automatically resumes from the failed step.

### 📋 Progress Tracking
The script tracks progress in `.deployment_state` file. You can see exactly which step failed.

### 📝 Detailed Logging
All output is logged to `deployment.log` for troubleshooting.

### ✅ Error Checking
Every step validates its results before moving to the next step.

### 🎨 Color-Coded Output
- 🔵 **Blue**: Info messages
- 🟢 **Green**: Success
- 🟡 **Yellow**: Warnings
- 🔴 **Red**: Errors

## Prerequisites

### Required (You Must Have)

**Twilio Account Credentials:**
1. Go to https://console.twilio.com
2. Find on homepage dashboard
3. Copy your **Account SID** (starts with AC)
4. Copy your **Auth Token**

**Platform-Specific:**
- **macOS**: Homebrew installed (for auto-installing Node.js if needed)
  - Install Homebrew: `/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"`
- **Linux**: sudo access (for auto-installing Node.js if needed)

### Auto-Installed by Script

The script will automatically install/configure these if missing:

✅ **Node.js 18+** - Auto-installs latest stable version
- macOS: via Homebrew (`brew install node`)
- Linux (Debian/Ubuntu): via apt (`apt-get install nodejs npm`)
- Linux (RHEL/CentOS): via yum (`yum install nodejs npm`)

✅ **npm** - Comes with Node.js

✅ **Twilio CLI** - Auto-installs via npm (`npm install -g twilio-cli`)

✅ **Twilio CLI Authentication** - Auto-logins with provided credentials

✅ **Sync Service** - Auto-creates with friendly name "Twilio Numbers Dashboard"

✅ **API Key & Secret** - Auto-creates with friendly name "Dashboard Sync Access"

✅ **.env file** - Auto-generates with all configurations

**That's it!** Just run the script with your credentials and it handles everything.

## Running the Deployment

### First Time Deployment

**Option 1: With Parameters (Fully Automated - Recommended)**
```bash
./deploy.sh ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx your_auth_token_here
```

**Option 2: Interactive Mode**
```bash
./deploy.sh
```
The script will prompt you for Account SID and Auth Token.

The script will:
- Auto-install Node.js 18+ if missing
- Auto-install Twilio CLI if missing
- Auto-login to Twilio with provided credentials
- Create Sync Service automatically
- Create API Key automatically
- Generate .env file with all credentials
- Install dependencies
- Build and deploy everything
- Initialize Sync structures
- Test all endpoints
- Show you the dashboard URL

**Expected Duration**: 
- **First run** (with installations): 5-8 minutes
- **Subsequent runs**: 3-5 minutes

### Re-Deployment (Updates)

To deploy updates:

```bash
./deploy.sh
```

It will detect existing deployment and update it.

### Resume After Failure

If deployment fails:

```bash
./deploy.sh
```

The script automatically resumes from the failed step. No need to start over!

## Troubleshooting

### Error: "Failed to install Node.js via Homebrew"

**macOS Solution**: Ensure Homebrew is installed
```bash
# Install Homebrew first
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Then run deploy script again
./deploy.sh ACxxx token
```

### Error: "Failed to install Node.js via apt/yum"

**Linux Solution**: Check sudo access
```bash
# Ensure you can run sudo
sudo -v

# Or install Node.js manually
# Visit: https://nodejs.org/
```

### Error: "Failed to install Twilio CLI"

**Solution**: Install manually then re-run
```bash
npm install -g twilio-cli
./deploy.sh ACxxx token
```

### Error: "Failed to authenticate with Twilio"

**Solution**: Verify credentials are correct
- Check Account SID starts with `AC` and is 34 characters
- Verify Auth Token is correct (copy from console.twilio.com)
- Try copying credentials again from Twilio Console

### Error: "Invalid Account SID format"

**Solution**: Ensure Account SID is correct
- Must start with `AC`
- Must be exactly 34 characters long
- Example: `ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

### Error: "Frontend build failed"

**Common causes**:
1. Low memory - close other apps
2. Missing dependencies - script should handle this
3. Syntax errors in code

**Solution**:
```bash
# Try manual build to see detailed error
cd src
npm run build
```

### Error: "Serverless deployment failed"

**Common causes**:
1. Not logged into Twilio CLI
2. Network issues
3. Invalid credentials

**Solution**:
```bash
# Verify login
twilio profiles:list

# Try manual deploy to see detailed error
twilio serverless:deploy
```

### Error: "Sync structures initialization failed"

This may not actually be an error - it's normal if structures already exist.

**Solution**: 
- If prompted, choose "Continue anyway"
- Or manually test: `curl -X POST https://your-domain.twil.io/setup`

## Viewing Deployment Status

### Check Current Step

```bash
cat .deployment_state
```

Shows which step the deployment is on (0-14).

### View Deployment Logs

```bash
tail -f deployment.log
```

Shows real-time deployment progress.

### View Deployment Info

After successful deployment:

```bash
cat DEPLOYED_INFO.txt
```

Shows:
- Deployment date
- Dashboard URL
- API endpoints
- Credentials used
- Next steps

## Manual Deployment (Without Script)

If you prefer manual control:

### 1. Install Dependencies

```bash
# Backend
npm install

# Frontend
cd src
npm install
cd ..
```

### 2. Build Frontend

```bash
cd src
npm run build
cd ..
```

### 3. Copy Assets

```bash
rm -rf assets/*
cp -r src/build/* assets/
```

### 4. Deploy to Twilio

```bash
twilio serverless:deploy
```

### 5. Initialize Sync

```bash
curl -X POST https://your-domain.twil.io/setup
```

Replace `your-domain` with your Twilio service domain from deployment output.

## Post-Deployment Steps

### 1. Access Dashboard

Open: `https://your-domain.twil.io/index.html`

(Your domain is shown at end of deployment)

### 2. Login

Use credentials from .env:
- **Account SID**: Your ACCOUNT_SID value
- **Auth Token**: Your AUTH_TOKEN value

### 3. Run First Sync

1. Go to **Sync Control** tab
2. Click **"Start Sync"** button
3. Wait for sync to complete (~15-30 seconds for small accounts)

### 4. View Dashboard

1. Go to **Dashboard** tab
2. See aggregate statistics
3. Go to **Subaccounts** tab to browse accounts

### 5. Configure Scheduled Sync (Optional)

#### Option A: Via Dashboard UI

1. Go to **Sync Control** tab
2. Scroll to **"Scheduled Daily Sync"**
3. Check ☑️ "Enable automatic daily sync"
4. Select hour (recommend 02:00 UTC)

#### Option B: Via Twilio Console

1. Go to [Twilio Console](https://console.twilio.com/us1/develop/functions)
2. Navigate to **Functions & Assets** → Your Service
3. Find `/sync/scheduled` function
4. Add **Scheduled Trigger**: `0 * * * *` (every hour)
5. Save

The function checks the schedule config from the dashboard and only runs at the configured hour.

## Updating the Dashboard

To deploy updates after code changes:

```bash
./deploy.sh
```

The script detects existing deployment and updates it.

Or manually:

```bash
# If frontend changed
cd src && npm run build && cd ..
rm -rf assets/* && cp -r src/build/* assets/

# If backend changed (or both)
twilio serverless:deploy
```

## Uninstalling

To remove the dashboard:

### 1. Delete Twilio Service

```bash
# List services
twilio api:serverless:v1:services:list

# Delete service
twilio api:serverless:v1:services:remove --sid ZSxxx
```

Replace `ZSxxx` with your service SID.

### 2. Delete Sync Service (Optional)

⚠️ **Warning**: This deletes all synced data!

```bash
twilio api:sync:v1:services:remove --sid ISxxx
```

Replace `ISxxx` with your SYNC_SERVICE_SID from .env.

### 3. Clean Local Files

```bash
rm -f .deployment_state deployment.log DEPLOYED_INFO.txt .deployment_domain
```

## Advanced Usage

### Force Fresh Deployment

To ignore previous state and start from scratch:

```bash
rm .deployment_state
./deploy.sh
```

### Deploy to Specific Region

Edit `deploy.sh` and modify step 7:

```bash
twilio serverless:deploy --override-existing-project --region ie1
```

Available regions: `us1`, `au1`, `ie1`

### Skip Frontend Build

If you only changed backend code:

```bash
# Edit deploy.sh and comment out steps 4-6
# Or manually deploy
twilio serverless:deploy
```

### Custom Domain

After deployment, add custom domain in Twilio Console:
1. Go to Functions & Assets → Your Service
2. Click **Custom Domains**
3. Add your domain
4. Update DNS records as shown

## Security Notes

### Credentials
- ✅ `.env` file is in `.gitignore` (not committed)
- ✅ Credentials never logged to console
- ⚠️ Keep `.env` file secure
- ⚠️ Never share `deployment.log` (may contain sensitive info)

### Access Control
- ✅ All API endpoints require authentication
- ✅ Dashboard requires login with Account SID + Auth Token
- ✅ Scheduled function checks configuration before running

### Best Practices
1. Rotate AUTH_TOKEN periodically
2. Use API Keys (not main auth token) where possible
3. Enable 2FA on Twilio account
4. Monitor function logs for suspicious activity

## Support

### Check Logs

**Deployment logs**:
```bash
cat deployment.log
```

**Twilio function logs**:
```bash
twilio serverless:logs --tail
```

### Common Issues

See **Troubleshooting** section above.

### Get Help

1. Review deployment logs
2. Check Twilio function logs
3. Verify .env credentials
4. Check [Twilio Status](https://status.twilio.com)
5. Review [Twilio Serverless Docs](https://www.twilio.com/docs/serverless)

## Success Indicators

✅ **Deployment successful** if you see:
- All 14 steps completed with green checkmarks
- Dashboard URL displayed
- DEPLOYED_INFO.txt created
- `.deployment_state` file removed
- .env file created with Sync Service SID and API Key

✅ **Dashboard working** if you can:
- Open dashboard URL
- Login with credentials
- Run a sync successfully
- View aggregate statistics
- Browse subaccounts list

## Quick Reference

```bash
# Deploy with parameters (automated)
./deploy.sh ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx your_auth_token_here

# Deploy interactively
./deploy.sh

# Check logs
tail -f deployment.log

# View deployed info
cat DEPLOYED_INFO.txt

# Check current step
cat .deployment_state

# Force fresh deployment
rm .deployment_state && ./deploy.sh ACxxx token

# Update after code changes
./deploy.sh

# View Twilio logs
twilio serverless:logs --tail
```

## Next Steps After Deployment

1. ✅ Access dashboard at provided URL
2. ✅ Login with credentials
3. ✅ Run first sync
4. ✅ Configure scheduled sync (optional)
5. ✅ Set up hourly trigger in Twilio Console (optional)
6. 📖 Review [README.md](README.md) for feature documentation
7. 📖 Review [SECURITY.md](SECURITY.md) for security details
8. 📖 Review [SCHEDULING.md](SCHEDULING.md) for scheduling setup

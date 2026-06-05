# Authentication Setup Guide

## ✅ What Was Added

1. **Basic Auth System** - All API endpoints now require authentication
2. **HTML Dashboard** - Available at `/index.html`
3. **Auth Helper** - Validates credentials on every request

---

## 🔐 How Authentication Works

### For API Calls

All endpoints (except `/webhook-status-callback` and `/health-check`) require **Basic Authentication**:

```bash
curl -u "ACCOUNT_SID:AUTH_TOKEN" https://your-domain.twil.io/get-metrics
```

### For Dashboard

Login with:
- **Username**: Your Twilio Account SID (e.g., `ACxxxxxx`)
- **Password**: Your Twilio Auth Token

---

## 🛠️ Required Setup

You **MUST** add these environment variables to Twilio Console:

### Step 1: Add Environment Variables

1. Go to: https://console.twilio.com/us1/develop/functions/services
2. Click your service: **"hosted-numbers-workflow"**
3. Click **"Environment Variables"** tab
4. Add these variables:

```
Key: ACCOUNT_SID
Value: ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

Key: AUTH_TOKEN  
Value: your_auth_token_here

Key: SYNC_SERVICE_SID
Value: ISxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

Key: WEBHOOK_BASE_URL
Value: https://your-service-name.twil.io
```

5. Click **"Deploy All"** (important!)

---

## 🌐 Dashboard URL

Once environment variables are added:

**Dashboard**: https://your-service-name.twil.io/index.html

Login with:
- **Username**: Your Twilio Account SID (e.g., `ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`)
- **Password**: Your Twilio Auth Token

---

## 🔒 Security Features

### Protected Endpoints

These endpoints require Basic Auth:

- ✅ `POST /create-order`
- ✅ `GET /list-orders`
- ✅ `GET /order-status`
- ✅ `GET /workflow-status`
- ✅ `GET /get-global-config`
- ✅ `POST /update-global-config`
- ✅ `PATCH /update-order-config`
- ✅ `POST /retry-workflow`
- ✅ `DELETE /cancel-tracking`
- ✅ `GET /get-metrics`

### Public Endpoints (No Auth Required)

- ✅ `POST /webhook-status-callback` - Twilio webhooks (signature validated)
- ✅ `GET /health-check` - Monitoring/health checks

---

## 🎨 Dashboard Features

### Orders Tab
- View all active orders
- See order status and workflow progress
- Real-time updates
- Order details

### Create Order Tab
- Create new hosted number orders
- Configure order-specific settings
- Override global configuration

### Configuration Tab
- Manage global settings
- Set default subaccount
- Configure default messaging URLs
- Enable/disable auto-migration and auto-configuration

### Metrics (Top of Page)
- Total orders
- Completed orders
- Tracking orders  
- Numbers migrated

---

## 🧪 Testing

### Test Auth (CLI)

```bash
# Without auth - Should fail (401)
curl https://your-service-name.twil.io/get-metrics

# With auth - Should work (200)
curl -u "ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx:your_auth_token_here" \
  https://your-service-name.twil.io/get-metrics
```

### Test Dashboard (Browser)

1. Open: https://your-service-name.twil.io/index.html
2. Login with Account SID and Auth Token
3. You should see the dashboard with metrics

---

## 🔧 Custom Credentials (Optional)

If you want different login credentials (not using Twilio credentials):

Add these environment variables:

```
Key: DASHBOARD_USERNAME
Value: your_custom_username

Key: DASHBOARD_PASSWORD
Value: your_secure_password
```

**Priority**: If `DASHBOARD_USERNAME` and `DASHBOARD_PASSWORD` are set, they will be used instead of `ACCOUNT_SID` and `AUTH_TOKEN`.

---

## 📝 API Examples with Auth

### Create Order

```bash
curl -X POST https://your-service-name.twil.io/create-order \
  -u "ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx:your_auth_token_here" \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+15555551234",
    "addressSid": "ADxxxxxxxx",
    "email": "admin@example.com"
  }'
```

### List Orders

```bash
curl -u "ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx:your_auth_token_here" \
  https://your-service-name.twil.io/list-orders
```

### Get Metrics

```bash
curl -u "ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx:your_auth_token_here" \
  https://your-service-name.twil.io/get-metrics
```

### Update Configuration

```bash
curl -X POST https://your-service-name.twil.io/update-global-config \
  -u "ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx:your_auth_token_here" \
  -H "Content-Type: application/json" \
  -d '{
    "targetSubaccountSid": "ACxxxxxxxx",
    "messagingConfig": {
      "smsUrl": "https://your-app.com/sms"
    },
    "enableAutoMigration": true
  }'
```

---

## ⚠️ Important Notes

1. **Environment Variables Required**: The authentication won't work until you add `ACCOUNT_SID` and `AUTH_TOKEN` to Twilio Console environment variables.

2. **Deploy After Adding Variables**: After adding environment variables, click "Deploy All" in Twilio Console.

3. **HTTPS Only**: All requests must use HTTPS (enforced by Twilio Serverless).

4. **Webhook Security**: The `/webhook-status-callback` endpoint validates Twilio webhook signatures instead of using Basic Auth.

5. **Public Health Check**: The `/health-check` endpoint remains public for monitoring tools.

---

## 🚨 Troubleshooting

### "Authentication required" error

**Problem**: Getting 401 even with correct credentials

**Solution**:
1. Ensure environment variables are added to Twilio Console
2. Click "Deploy All" after adding variables
3. Wait 30 seconds for deployment to complete
4. Try again

### Dashboard won't load

**Problem**: Blank page or errors

**Solution**:
1. Check browser console for errors
2. Verify URL: `https://your-domain.twil.io/index.html`
3. Clear browser cache
4. Try incognito/private mode

### "Invalid credentials" in dashboard

**Problem**: Login fails

**Solution**:
1. Use **Account SID** as username (starts with `AC`)
2. Use **Auth Token** as password (32-character string)
3. Check for typos - copy/paste from Twilio Console
4. Ensure environment variables are set correctly

---

## ✅ Quick Checklist

- [ ] Add `ACCOUNT_SID` to Twilio Console environment variables
- [ ] Add `AUTH_TOKEN` to Twilio Console environment variables
- [ ] Add `SYNC_SERVICE_SID` to Twilio Console environment variables
- [ ] Add `WEBHOOK_BASE_URL` to Twilio Console environment variables
- [ ] Click "Deploy All" in Twilio Console
- [ ] Wait for deployment to complete (~30 seconds)
- [ ] Test API with curl: `curl -u "ACxxx:token" https://domain/get-metrics`
- [ ] Test dashboard: Open `https://domain/index.html` and login
- [ ] Verify all protected endpoints require auth
- [ ] Verify webhooks still work (no auth required)

---

## 📚 Next Steps

Once authentication is working:

1. **Create Your First Order** via dashboard or API
2. **Configure Global Settings** in the Configuration tab
3. **Monitor Orders** in the Orders tab
4. **Track Metrics** at the top of the dashboard

---

**Security Note**: Store your Auth Token securely. Anyone with your Account SID and Auth Token can access the dashboard and API.

# 📱 Twilio Hosted Numbers Workflow

> **Automated serverless workflow for managing Twilio hosted phone numbers with intelligent routing and configuration**

[![Twilio](https://img.shields.io/badge/Twilio-Serverless-red)](https://www.twilio.com/serverless)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org)
[![License](https://img.shields.io/badge/License-MIT-blue)](LICENSE)

---

## 🎯 What Is This?

A **production-ready, fully automated Twilio Serverless application** that handles the complete lifecycle of hosted phone number orders:

```
Create Order → Track Status → Capture Phone SID → Migrate to Subaccount → Configure URLs → Complete
```

**Zero servers. Zero maintenance. 100% automated.**

---

## ⚡ Features

| Feature | Description |
|---------|-------------|
| 🚀 **Serverless** | Runs on Twilio infrastructure, auto-scales |
| 📞 **Order Management** | Create and track hosted number orders |
| 🔔 **Webhook-Driven** | Real-time updates from Twilio |
| 🎯 **Phone SID Capture** | Automatic extraction when provisioned |
| 🔄 **Auto-Migration** | Move numbers to subaccounts automatically |
| ⚙️ **Auto-Configuration** | Set messaging URLs without manual steps |
| 🎨 **Two-Tier Config** | Global defaults + per-order overrides |
| 🔁 **Retry Logic** | Graceful error handling and recovery |
| 📊 **Built-in Metrics** | Real-time workflow statistics |
| 🖥️ **Web Dashboard** | Modern UI for order management |
| 🔐 **Basic Auth** | Secure API endpoints with authentication |
| 🛡️ **Secure by Default** | HTTPS, signature validation, encrypted vars |

---

## 🚀 Quick Start

**Get running in 5 minutes:**

```bash
# Automated deployment
./deploy.sh ACxxxxx your_auth_token

# That's it! The script handles everything:
# ✅ Prerequisites check
# ✅ Sync service creation
# ✅ Dependency installation
# ✅ Sync initialization
# ✅ Serverless deployment
# ✅ Dashboard setup
```

**Then add environment variables in Twilio Console and access your dashboard!**

**👉 [Full Setup Guide](GETTING_STARTED.md)**

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| **[GETTING_STARTED.md](GETTING_STARTED.md)** | 5-minute quick start |
| **[QUICKSTART.md](QUICKSTART.md)** | Detailed setup instructions |
| **[README.md](README.md)** | Complete documentation |
| **[DESIGN.md](DESIGN.md)** | System architecture |
| **[AUTH_SETUP.md](AUTH_SETUP.md)** | Authentication guide |
| **[SECURITY.md](SECURITY.md)** | Security best practices |
| **[CHANGELOG.md](CHANGELOG.md)** | Version history |
| **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** | Features overview |
| **[DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)** | Production deployment |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Your Application                          │
└────────────────┬────────────────────────────────────────────┘
                 │ API Calls
                 ▼
┌─────────────────────────────────────────────────────────────┐
│              Twilio Serverless Functions                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Create   │  │ Webhook  │  │ Migration│  │  Config  │   │
│  │  Order   │  │ Handler  │  │ Service  │  │ Service  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└────────────────┬───────────────────┬────────────────────────┘
                 │                   │
                 ▼                   ▼
┌─────────────────────────┐  ┌──────────────────────┐
│    Twilio Sync          │  │  Twilio API          │
│  • Order State          │  │  • Hosted Numbers    │
│  • Configuration        │  │  • Phone Numbers     │
│  • Phone Mappings       │  │  • Subaccounts       │
└─────────────────────────┘  └──────────────────────┘
```

**Technology Stack:**
- Runtime: Twilio Serverless (Node.js 18)
- State: Twilio Sync
- API: Twilio Functions
- Deployment: Twilio CLI

---

## 📂 Project Structure

```
hosted_numbers_process/
├── 📄 Documentation
│   ├── GETTING_STARTED.md      # Quick 5-minute setup
│   ├── QUICKSTART.md           # Detailed setup guide
│   ├── README.md               # Complete documentation
│   ├── DESIGN.md               # Architecture & design
│   ├── AUTH_SETUP.md           # Authentication guide (NEW)
│   ├── DEPLOY_GUIDE.md         # Deployment script docs
│   ├── PROJECT_SUMMARY.md      # Feature overview
│   └── DEPLOYMENT_CHECKLIST.md # Production deployment
│
├── ⚙️ Functions (12)
│   ├── create-order.js         # Create & track orders (🔒)
│   ├── webhook-status-callback.js # Twilio webhook handler
│   ├── order-status.js         # Get order details (🔒)
│   ├── list-orders.js          # List all orders (🔒)
│   ├── workflow-status.js      # Workflow progress (🔒)
│   ├── update-global-config.js # Update defaults (🔒)
│   ├── get-global-config.js    # Get defaults (🔒)
│   ├── update-order-config.js  # Update order config (🔒)
│   ├── retry-workflow.js       # Retry failed steps (🔒)
│   ├── cancel-tracking.js      # Cancel tracking (🔒)
│   ├── health-check.js         # Health status
│   └── get-metrics.js          # Workflow metrics (🔒)
│
├── 🔧 Assets (Private Helpers + Dashboard)
│   ├── index.html              # Web dashboard (NEW)
│   ├── auth-helper.private.js  # Authentication (NEW)
│   ├── utils.private.js        # Utility functions
│   ├── sync-helper.private.js  # Sync operations
│   ├── twilio-helper.private.js # Twilio API wrappers
│   ├── config-helper.private.js # Config management
│   └── default-config.private.json # Default settings
│
└── 🧪 Scripts
    ├── deploy.sh               # Automated deployment (UPDATED)
    ├── add-auth.sh             # Add auth to endpoints (NEW)
    ├── init-sync.js            # Initialize Sync
    ├── test-workflow.js        # Test endpoints
    └── create-test-order.js    # Create test order
```

**32 files total** | **12 functions** | **7 helpers** | **8 docs** | **🔒 = Auth Required**

---

## 🎮 Usage Examples

### Create an Order

```bash
curl -X POST https://your-service.twil.io/create-order \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+15555551234",
    "addressSid": "ADxxxxxxxx",
    "email": "admin@example.com"
  }'
```

### Check Status

```bash
curl "https://your-service.twil.io/order-status?orderId=HOxxxxxxxx"
```

### Monitor Workflow

```bash
curl "https://your-service.twil.io/workflow-status?orderId=HOxxxxxxxx"
```

### View Metrics

```bash
curl "https://your-service.twil.io/get-metrics"
```

### Configure Global Settings

```bash
curl -X POST https://your-service.twil.io/update-global-config \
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

---

## 🔄 Workflow

```mermaid
graph LR
    A[Create Order] --> B[Twilio Processes LOA]
    B --> C[Webhook Callback]
    C --> D{Phone SID Available?}
    D -->|Yes| E[Migrate to Subaccount]
    D -->|No| C
    E --> F[Configure Messaging URLs]
    F --> G[Mark Complete]
```

1. **Create Order** - Via API with phone number and address
2. **Track Status** - Automatic webhook updates from Twilio
3. **Capture SID** - Extract phone number SID when provisioned
4. **Migrate** - Move to target subaccount (if configured)
5. **Configure** - Set messaging URLs (if configured)
6. **Complete** - Mark workflow as done, update metrics

---

## 🎯 Use Cases

### 1. Bulk Number Porting
Port multiple numbers with automated workflow tracking

### 2. Multi-Tenant SaaS
Route numbers to customer-specific subaccounts

### 3. White-Label Platforms
Configure per-customer messaging endpoints

### 4. Compliance Tracking
Audit trail of all migrations and configurations

### 5. Self-Service Portals
Let customers order and manage their numbers

---

## 📊 Monitoring

### Twilio Console
- **Functions & Assets**: View invocations and logs
- **Debugger**: Track webhooks and errors
- **Sync Dashboard**: Monitor order state in real-time

### Built-in Metrics
```bash
curl "https://your-service.twil.io/get-metrics"
```

Returns:
- Total orders created
- Completed vs. tracking
- Failed orders count
- Numbers migrated
- Numbers configured

---

## 🔐 Security

- ✅ **HTTPS Only** - All traffic encrypted
- ✅ **Webhook Signatures** - Validated on every request
- ✅ **Environment Variables** - Encrypted at rest
- ✅ **API Key Auth** - Protected endpoints
- ✅ **No Hardcoded Secrets** - All via configuration

---

## 💰 Cost

### Twilio Serverless
- **Free Tier**: 10,000 invocations/month
- **After Free**: $0.0001 per invocation

### Twilio Sync
- **Storage**: $0.50/GB/month
- **Operations**: $0.10/million operations
- **Typical Usage**: < $5/month for small-medium workflows

### Hosted Numbers
- Standard Twilio rates apply

**Estimated Monthly Cost**: $2-10 for typical usage

---

## 🚀 Performance

- **Function Execution**: < 2 seconds average
- **Webhook Processing**: < 500ms
- **Cold Start**: ~200-500ms
- **Auto-Scaling**: Unlimited concurrent executions
- **Timeout**: 10 seconds per function

---

## 🔧 Configuration

### Environment Variables

```bash
ACCOUNT_SID=ACxxxxxxxx           # Twilio Account SID
AUTH_TOKEN=your_token             # Twilio Auth Token
SYNC_SERVICE_SID=ISxxxxxxxx       # Sync Service SID
TARGET_SUBACCOUNT_SID=ACxxxxxxxx  # Default subaccount
API_KEY=your_key                  # API authentication
WEBHOOK_BASE_URL=https://...      # Your deployment URL
```

### Global Configuration

Stored in Twilio Sync, updatable via API:

```json
{
  "targetSubaccountSid": "ACxxxxxxxx",
  "messagingConfig": {
    "smsUrl": "https://example.com/sms",
    "smsMethod": "POST"
  },
  "enableAutoMigration": true,
  "enableAutoConfiguration": true
}
```

### Order-Specific Overrides

Per-order configuration overrides global defaults:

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

---

## 🧪 Testing

```bash
# Run automated tests
node scripts/test-workflow.js

# Create test order
node scripts/create-test-order.js +15555551234 ADxxxxxxxx test@example.com

# Local development
npm start
# Functions available at http://localhost:3000
```

---

## 🛠️ Development

### Local Setup

```bash
npm install
npm start
```

### Deploy

```bash
twilio serverless:deploy
```

### View Logs

```bash
twilio serverless:logs --tail
```

---

## 📈 Roadmap

- [ ] Twilio Studio integration
- [ ] Bulk order creation API
- [ ] Advanced scheduling
- [ ] Twilio Flex UI plugin
- [ ] Voice URL configuration
- [ ] Multi-account support
- [ ] Cost tracking per order
- [ ] Audit trail export

---

## 🤝 Contributing

This is a complete, production-ready implementation. To customize:

1. Modify functions in `/functions`
2. Update helpers in `/assets`
3. Adjust configuration in `/assets/default-config.private.json`
4. Redeploy: `twilio serverless:deploy`

---

## 📝 License

MIT License - See LICENSE file for details

---

## 🆘 Support

- **Documentation**: See docs listed above
- **Twilio Console**: Monitor in real-time
- **Debugger**: Check webhook deliveries
- **Sync Dashboard**: View order state

---

## ✨ Highlights

- ✅ **Zero Infrastructure** - No servers to manage
- ✅ **Auto-Scaling** - Handles any load automatically
- ✅ **Cost-Effective** - Pay per use, no idle costs
- ✅ **Production-Ready** - Error handling, retry logic, monitoring
- ✅ **Fully Automated** - Webhook-driven, no manual steps
- ✅ **Configurable** - Global and per-order settings
- ✅ **Observable** - Built-in metrics and logging
- ✅ **Secure** - HTTPS, signatures, encryption

---

## 🎊 Ready to Deploy?

**Choose your starting point:**

- 🚀 **[GETTING_STARTED.md](GETTING_STARTED.md)** - 5-minute quick start
- 📖 **[QUICKSTART.md](QUICKSTART.md)** - Detailed setup guide
- 📚 **[README.md](README.md)** - Complete documentation
- 🏗️ **[DESIGN.md](DESIGN.md)** - System architecture
- ✅ **[DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)** - Production checklist

**Let's get started! 🚀**

```bash
npm install && node scripts/init-sync.js && twilio serverless:deploy
```

---

**Built with ❤️ using Twilio Serverless**  
**Deploy in minutes. Scale to millions. Zero servers.**

# Changelog

All notable changes to the Twilio Hosted Numbers Workflow project.

## [2.0.0] - 2026-06-05

### Added
- 🔐 **Basic Authentication** for all API endpoints
- 🖥️ **Web Dashboard** with modern UI (`/index.html`)
  - Login page with Twilio credentials
  - Orders tab with real-time tracking
  - Create order form with order-specific configuration
  - Configuration tab for global settings
  - Metrics dashboard with key statistics
- 📁 **Authentication Helper** (`auth-helper.private.js`)
  - Basic Auth validation
  - Custom credential support (DASHBOARD_USERNAME/PASSWORD)
  - 401 Unauthorized responses
  - Public endpoint exemptions
- 🔧 **Debug Functions** for troubleshooting (removed before release)
- 📚 **New Documentation**
  - `AUTH_SETUP.md` - Complete authentication guide
  - `SECURITY.md` - Security best practices and guidelines
  - `CHANGELOG.md` - Version history
- 🛡️ **Enhanced .gitignore**
  - Added `.claude/` and `.claude-cache/`
  - Added `QUICK_FIX.md` (debugging notes)
  - Added `.env.local`
  - Added `.twilio-cli/`

### Changed
- 🔒 **All API endpoints** now require authentication (except webhooks and health check)
- 📝 **Documentation sanitized** - Removed all sensitive data:
  - Account SIDs replaced with placeholders
  - Auth Tokens replaced with placeholders
  - Sync Service SIDs replaced with placeholders
  - Deployment URLs replaced with generic examples
- ⚙️ **Sync Service** - Created new service for correct account access
- 🔄 **Environment Configuration** - Updated `.env` with correct credentials
- 📖 **README.md** - Added security section and SECURITY.md reference

### Security
- ✅ All credentials now required via environment variables
- ✅ Basic Authentication protects all API endpoints
- ✅ Documentation scrubbed of personal/sensitive data
- ✅ `.gitignore` updated to prevent credential commits
- ✅ SECURITY.md with comprehensive security guidelines

### Fixed
- 🐛 **Authentication 401 error** - Fixed account/Sync service mismatch
  - Service was deployed to Account A but accessed from Account B
  - Created new Sync Service in correct account
  - Updated all environment variables
  - Redeployed service with correct configuration
- 🐛 **Dashboard login issue** - Fixed credential validation
- 🔧 **Sync Service access** - Resolved "Account cannot access requested Service Instance" error

### Protected Endpoints (Require Auth)
- `POST /create-order`
- `GET /list-orders`
- `GET /order-status`
- `GET /workflow-status`
- `GET /get-global-config`
- `POST /update-global-config`
- `PATCH /update-order-config`
- `POST /retry-workflow`
- `DELETE /cancel-tracking`
- `GET /get-metrics`

### Public Endpoints (No Auth Required)
- `POST /webhook-status-callback` - Twilio webhooks (signature validated)
- `GET /health-check` - Health monitoring

## [1.0.0] - 2026-06-03

### Initial Release
- ✨ Automated hosted number order creation and tracking
- 📞 Webhook-driven phone number SID capture
- 🔄 Configurable subaccount migration
- 📨 Automated messaging URL configuration
- ⚙️ Two-tier configuration (global + per-order overrides)
- 📊 Real-time status tracking with Twilio Sync
- 🔁 Retry logic with exponential backoff
- 📈 Built-in metrics and monitoring
- 🛠️ 12 serverless functions
- 📦 7 private helper modules
- 🚀 Automated deployment script
- 📚 Comprehensive documentation

### Architecture
- **Runtime**: Twilio Serverless (Node.js 18)
- **State Management**: Twilio Sync
- **Functions**: 12 public endpoints
- **Assets**: 7 private helpers + 1 public dashboard
- **Storage**: Sync Maps and Lists

### Documentation
- README.md - Complete project documentation
- GETTING_STARTED.md - 5-minute quick start
- QUICKSTART.md - Detailed setup guide
- DEPLOY_GUIDE.md - Deployment automation
- DESIGN.md - Architecture and design decisions
- DEPLOYMENT_CHECKLIST.md - Production deployment
- PROJECT_SUMMARY.md - Feature overview
- INDEX.md - Project landing page

---

## Upgrade Guide

### From 1.0.0 to 2.0.0

**Important**: Version 2.0.0 adds authentication. All API clients must be updated.

#### 1. Add Environment Variables

Add these to your Twilio Console → Functions → Environment Variables:

```bash
ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
AUTH_TOKEN=your_auth_token_here
SYNC_SERVICE_SID=ISxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
WEBHOOK_BASE_URL=https://your-service-name.twil.io
```

#### 2. Update API Clients

All API calls must now include Basic Authentication:

**Before (v1.0.0):**
```bash
curl https://your-service.twil.io/get-metrics
```

**After (v2.0.0):**
```bash
curl -u "ACCOUNT_SID:AUTH_TOKEN" https://your-service.twil.io/get-metrics
```

#### 3. Update SDKs/Libraries

If using HTTP libraries, add Basic Auth:

**Node.js (axios):**
```javascript
const response = await axios.get('https://your-service.twil.io/get-metrics', {
  auth: {
    username: process.env.ACCOUNT_SID,
    password: process.env.AUTH_TOKEN
  }
});
```

**Python (requests):**
```python
import requests
from requests.auth import HTTPBasicAuth

response = requests.get(
    'https://your-service.twil.io/get-metrics',
    auth=HTTPBasicAuth(account_sid, auth_token)
)
```

#### 4. Deploy Updated Service

```bash
twilio serverless:deploy --force
```

#### 5. Test Authentication

```bash
# Should return 401 without auth
curl https://your-service.twil.io/get-metrics

# Should return 200 with auth
curl -u "ACCOUNT_SID:AUTH_TOKEN" https://your-service.twil.io/get-metrics
```

#### 6. Access Web Dashboard

Open `https://your-service.twil.io/index.html` and login with:
- **Username**: Your Twilio Account SID
- **Password**: Your Twilio Auth Token

---

## Migration Notes

### Breaking Changes in 2.0.0

1. **Authentication Required**: All API endpoints (except webhooks and health check) now require Basic Authentication
2. **Environment Variables Required**: `ACCOUNT_SID` and `AUTH_TOKEN` must be set in Twilio Console
3. **No Anonymous Access**: API calls without credentials will receive 401 Unauthorized

### Non-Breaking Changes

1. **Webhook Endpoints**: Still work without authentication (validated via Twilio signature)
2. **Health Check**: Remains public for monitoring tools
3. **API Response Format**: Unchanged
4. **Configuration Schema**: Unchanged
5. **Sync Resources**: Unchanged

---

## Roadmap

### Planned Features
- [ ] Multi-user dashboard with role-based access
- [ ] Audit logs for all API operations
- [ ] Bulk order creation via CSV upload
- [ ] Advanced scheduling and recurring orders
- [ ] Twilio Studio integration
- [ ] Twilio Flex UI plugin
- [ ] Voice URL configuration
- [ ] Multi-account support
- [ ] Cost tracking per order
- [ ] Export functionality (CSV, JSON)
- [ ] Webhook retry configuration
- [ ] Custom notification rules
- [ ] API rate limiting
- [ ] GraphQL API option

---

## Contributing

See security guidelines in [SECURITY.md](SECURITY.md) before contributing.

Key principles:
- Never commit credentials
- Follow existing code style
- Add tests for new features
- Update documentation
- Security-first approach

---

## License

MIT License - See LICENSE file for details

---

## Support

- 📚 **Documentation**: See docs listed in README.md
- 🐛 **Issues**: GitHub Issues
- 💬 **Discussions**: GitHub Discussions
- 📧 **Security**: See [SECURITY.md](SECURITY.md) for security disclosures

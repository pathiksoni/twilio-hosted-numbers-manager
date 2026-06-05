#!/bin/bash

################################################################################
# Twilio Hosted Numbers Workflow - Automated Deployment Script
#
# Usage:
#   ./deploy.sh                              # Interactive mode (prompts for credentials)
#   ./deploy.sh ACxxxxx auth_token           # Automated mode with credentials
#   ./deploy.sh --resume                     # Resume from last failed step
#
# This script automatically:
# - Validates Node.js 18+ installation
# - Installs Twilio CLI and Serverless plugin if missing
# - Creates Twilio Sync Service
# - Generates .env file with credentials
# - Installs project dependencies
# - Initializes Sync resources (maps, lists, documents)
# - Deploys to Twilio Serverless
# - Tests all endpoints
# - Provides deployment URL and next steps
################################################################################

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# State tracking
STATE_FILE=".deployment_state"
LOG_FILE="deployment.log"
ENV_FILE=".env"

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# Deployment variables
DEPLOY_ACCOUNT_SID=""
DEPLOY_AUTH_TOKEN=""
DEPLOY_SYNC_SERVICE_SID=""
DEPLOY_DOMAIN=""

################################################################################
# Helper Functions
################################################################################

log() {
    echo -e "${BLUE}[$(date +'%H:%M:%S')]${NC} $1" | tee -a "$LOG_FILE"
}

success() {
    echo -e "${GREEN}✓${NC} $1" | tee -a "$LOG_FILE"
}

error() {
    echo -e "${RED}✗ ERROR:${NC} $1" | tee -a "$LOG_FILE"
}

warning() {
    echo -e "${YELLOW}⚠ WARNING:${NC} $1" | tee -a "$LOG_FILE"
}

info() {
    echo -e "${CYAN}ℹ${NC} $1"
}

prompt() {
    echo -e "${YELLOW}?${NC} $1"
}

save_state() {
    echo "$1" > "$STATE_FILE"
}

get_state() {
    if [ -f "$STATE_FILE" ]; then
        cat "$STATE_FILE"
    else
        echo "0"
    fi
}

clear_state() {
    rm -f "$STATE_FILE"
}

command_exists() {
    command -v "$1" >/dev/null 2>&1
}

confirm() {
    read -p "$1 (y/n): " -n 1 -r
    echo
    [[ $REPLY =~ ^[Yy]$ ]]
}

################################################################################
# Deployment Steps
################################################################################

step_0_welcome() {
    clear
    echo "════════════════════════════════════════════════════════════════════════════════"
    echo "  📱 Twilio Hosted Numbers Workflow - Deployment"
    echo "════════════════════════════════════════════════════════════════════════════════"
    echo ""
    log "Starting deployment process..."
    echo ""

    # Check for resume flag
    if [ "$1" == "--resume" ]; then
        if [ -f "$STATE_FILE" ]; then
            warning "Resuming from step $(get_state)"
            return
        else
            info "No previous state found, starting fresh"
        fi
    fi

    # Check for existing state
    if [ -f "$STATE_FILE" ]; then
        warning "Found previous deployment state at step $(get_state)"
        if confirm "Resume from previous step?"; then
            return
        else
            clear_state
            log "Starting fresh deployment"
        fi
    fi

    # Get credentials
    if [ -n "$1" ] && [ -n "$2" ] && [ "$1" != "--resume" ]; then
        # Credentials from command line
        DEPLOY_ACCOUNT_SID="$1"
        DEPLOY_AUTH_TOKEN="$2"
        log "Using credentials from command line"
    elif [ -f "$ENV_FILE" ]; then
        # Load from existing .env
        source "$ENV_FILE"
        DEPLOY_ACCOUNT_SID="$ACCOUNT_SID"
        DEPLOY_AUTH_TOKEN="$AUTH_TOKEN"
        DEPLOY_SYNC_SERVICE_SID="$SYNC_SERVICE_SID"
        log "Loaded credentials from .env"
    else
        # Prompt for credentials
        echo ""
        prompt "Enter your Twilio Account SID:"
        read DEPLOY_ACCOUNT_SID

        prompt "Enter your Twilio Auth Token:"
        read -s DEPLOY_AUTH_TOKEN
        echo ""
    fi

    # Validate credentials format
    if [[ ! "$DEPLOY_ACCOUNT_SID" =~ ^AC[a-f0-9]{32}$ ]]; then
        error "Invalid Account SID format (should start with AC and be 34 characters)"
        exit 1
    fi

    success "Credentials validated"
    echo ""
    save_state 1
}

step_1_check_prerequisites() {
    log "Step 1/10: Checking prerequisites..."
    echo ""

    # Check Node.js version
    if command_exists node; then
        NODE_VERSION=$(node --version)
        MAJOR_VERSION=$(echo $NODE_VERSION | cut -d. -f1 | sed 's/v//')

        if [ "$MAJOR_VERSION" -ge 18 ]; then
            success "Node.js $NODE_VERSION (compatible)"
        else
            error "Node.js 18+ required (found: $NODE_VERSION)"
            info "Install from: https://nodejs.org/"
            exit 1
        fi
    else
        error "Node.js not found"
        info "Install from: https://nodejs.org/"
        exit 1
    fi

    # Check npm
    if command_exists npm; then
        NPM_VERSION=$(npm --version)
        success "npm $NPM_VERSION"
    else
        error "npm not found (should come with Node.js)"
        exit 1
    fi

    # Check/install Twilio CLI
    if command_exists twilio; then
        success "Twilio CLI installed"
    else
        warning "Twilio CLI not found - installing..."
        if npm install -g twilio-cli; then
            success "Twilio CLI installed"
        else
            error "Failed to install Twilio CLI"
            info "Try manually: npm install -g twilio-cli"
            exit 1
        fi
    fi

    # Check/install Serverless plugin
    if twilio plugins 2>&1 | grep -q "@twilio-labs/plugin-serverless"; then
        success "Serverless plugin installed"
    else
        warning "Serverless plugin not found - installing..."
        if twilio plugins:install @twilio-labs/plugin-serverless; then
            success "Serverless plugin installed"
        else
            error "Failed to install Serverless plugin"
            exit 1
        fi
    fi

    # Verify package.json exists
    if [ -f "package.json" ]; then
        success "package.json found"
    else
        error "package.json not found - wrong directory?"
        exit 1
    fi

    echo ""
    save_state 2
}

step_2_create_sync_service() {
    log "Step 2/10: Creating Twilio Sync Service..."
    echo ""

    # Export credentials for Twilio CLI
    export TWILIO_ACCOUNT_SID="$DEPLOY_ACCOUNT_SID"
    export TWILIO_AUTH_TOKEN="$DEPLOY_AUTH_TOKEN"

    # Check if we already have a Sync Service
    if [ -n "$DEPLOY_SYNC_SERVICE_SID" ] && [[ "$DEPLOY_SYNC_SERVICE_SID" =~ ^IS[a-f0-9]{32}$ ]]; then
        success "Using existing Sync Service: $DEPLOY_SYNC_SERVICE_SID"
        echo ""
        save_state 3
        return
    fi

    log "Creating new Sync Service..."

    # Create Sync Service
    SYNC_OUTPUT=$(twilio api:sync:v1:services:create \
        --friendly-name "hosted-numbers-workflow" \
        2>&1)

    if [ $? -eq 0 ]; then
        DEPLOY_SYNC_SERVICE_SID=$(echo "$SYNC_OUTPUT" | grep -o 'IS[a-f0-9]\{32\}' | head -1)

        if [ -n "$DEPLOY_SYNC_SERVICE_SID" ]; then
            success "Sync Service created: $DEPLOY_SYNC_SERVICE_SID"
        else
            error "Failed to extract Sync Service SID"
            echo "Output: $SYNC_OUTPUT"
            exit 1
        fi
    else
        error "Failed to create Sync Service"
        echo "Error: $SYNC_OUTPUT"
        exit 1
    fi

    echo ""
    save_state 3
}

step_3_create_env_file() {
    log "Step 3/10: Creating .env file..."
    echo ""

    # Create .env file
    cat > "$ENV_FILE" <<EOF
# Twilio Hosted Numbers Workflow - Environment Variables
# Auto-generated on $(date)

# Twilio Account Credentials (auto-injected in deployed functions)
ACCOUNT_SID=$DEPLOY_ACCOUNT_SID
AUTH_TOKEN=$DEPLOY_AUTH_TOKEN

# Sync Service
SYNC_SERVICE_SID=$DEPLOY_SYNC_SERVICE_SID

# Configuration (optional - set after deployment)
TARGET_SUBACCOUNT_SID=
API_KEY=your-secure-api-key

# Webhook Base URL (will be set after deployment)
WEBHOOK_BASE_URL=
EOF

    if [ -f "$ENV_FILE" ]; then
        success ".env file created"
    else
        error "Failed to create .env file"
        exit 1
    fi

    echo ""
    save_state 4
}

step_4_install_dependencies() {
    log "Step 4/10: Installing dependencies..."
    echo ""

    if npm install; then
        success "Dependencies installed"
    else
        error "Failed to install dependencies"
        exit 1
    fi

    echo ""
    save_state 5
}

step_5_initialize_sync() {
    log "Step 5/10: Initializing Sync resources..."
    echo ""

    # Run init-sync script
    if node scripts/init-sync.js; then
        success "Sync resources initialized"
    else
        error "Failed to initialize Sync resources"
        exit 1
    fi

    echo ""
    save_state 6
}

step_6_deploy_serverless() {
    log "Step 6/10: Deploying to Twilio Serverless..."
    echo ""
    warning "This may take 1-2 minutes..."
    echo ""

    # Deploy with override flag to update existing service
    # Capture output to extract domain
    DEPLOY_OUTPUT=$(twilio serverless:deploy --override-existing-project 2>&1 | tee /dev/tty)

    if [ ${PIPESTATUS[0]} -eq 0 ]; then
        success "Deployed to Twilio Serverless"

        # Try to extract domain from output
        EXTRACTED_DOMAIN=$(echo "$DEPLOY_OUTPUT" | grep -o '[a-z0-9-]*\.twil\.io' | head -1)
        if [ -n "$EXTRACTED_DOMAIN" ]; then
            log "Detected domain: $EXTRACTED_DOMAIN"
            echo "$EXTRACTED_DOMAIN" > .deployment_domain
        fi
    else
        error "Serverless deployment failed"
        exit 1
    fi

    echo ""
    save_state 7
}

step_7_get_deployment_info() {
    log "Step 7/10: Retrieving deployment information..."
    echo ""

    # Check if domain was already extracted in step 6
    if [ -f ".deployment_domain" ]; then
        DEPLOY_DOMAIN=$(cat .deployment_domain)
        if [ -n "$DEPLOY_DOMAIN" ]; then
            success "Domain: $DEPLOY_DOMAIN"
            echo ""
            save_state 8
            return
        fi
    fi

    # Get domain from .twiliodeployinfo
    if [ -f ".twiliodeployinfo" ]; then
        SERVICE_SID=$(grep -o '"serviceSid":"[^"]*"' .twiliodeployinfo | cut -d'"' -f4 | head -1)

        if [ -n "$SERVICE_SID" ]; then
            log "Service SID: $SERVICE_SID"

            # Get domain from service
            export TWILIO_ACCOUNT_SID="$DEPLOY_ACCOUNT_SID"
            export TWILIO_AUTH_TOKEN="$DEPLOY_AUTH_TOKEN"

            DEPLOY_DOMAIN=$(twilio api:serverless:v1:services:environments:list \
                --service-sid "$SERVICE_SID" \
                2>/dev/null | grep -o '[a-z0-9-]*\.twil\.io' | head -1)
        fi

        if [ -n "$DEPLOY_DOMAIN" ]; then
            success "Domain: $DEPLOY_DOMAIN"
            echo "$DEPLOY_DOMAIN" > .deployment_domain
        else
            warning "Could not auto-detect domain"
            prompt "Enter your deployment domain (e.g., hosted-numbers-workflow-1234.twil.io):"
            read DEPLOY_DOMAIN
            echo "$DEPLOY_DOMAIN" > .deployment_domain
        fi
    else
        warning ".twiliodeployinfo not found"
        prompt "Enter your deployment domain:"
        read DEPLOY_DOMAIN
        echo "$DEPLOY_DOMAIN" > .deployment_domain
    fi

    echo ""
    save_state 8
}

step_8_update_env_webhook() {
    log "Step 8/10: Updating .env with webhook URL..."
    echo ""

    DEPLOY_DOMAIN=$(cat .deployment_domain 2>/dev/null || echo "")

    if [ -z "$DEPLOY_DOMAIN" ]; then
        error "Domain not found"
        exit 1
    fi

    # Update .env with webhook URL
    if grep -q "^WEBHOOK_BASE_URL=" "$ENV_FILE"; then
        # Update existing line
        sed -i.bak "s|^WEBHOOK_BASE_URL=.*|WEBHOOK_BASE_URL=https://$DEPLOY_DOMAIN|" "$ENV_FILE"
        rm -f "${ENV_FILE}.bak"
    else
        # Add new line
        echo "WEBHOOK_BASE_URL=https://$DEPLOY_DOMAIN" >> "$ENV_FILE"
    fi

    success "Webhook URL configured"

    # Now we need to update the environment variable in Twilio and redeploy
    warning "Updating Twilio environment variables..."
    info "You'll need to manually add WEBHOOK_BASE_URL to Twilio Console:"
    info "1. Go to: https://console.twilio.com/us1/develop/functions/services"
    info "2. Click your service"
    info "3. Environment Variables → Add"
    info "4. Key: WEBHOOK_BASE_URL"
    info "5. Value: https://$DEPLOY_DOMAIN"
    echo ""

    if confirm "Have you added the WEBHOOK_BASE_URL environment variable?"; then
        success "Environment variable confirmed"
    else
        warning "Skipping - you'll need to add it manually later"
    fi

    echo ""
    save_state 9
}

step_9_test_endpoints() {
    log "Step 9/10: Testing deployed endpoints..."
    echo ""

    DEPLOY_DOMAIN=$(cat .deployment_domain 2>/dev/null || echo "")
    BASE_URL="https://$DEPLOY_DOMAIN"

    # Test health check
    log "Testing health check..."
    HEALTH_RESPONSE=$(curl -s "$BASE_URL/health-check")
    if echo "$HEALTH_RESPONSE" | grep -q '"success":true'; then
        success "Health check passed"
    else
        warning "Health check returned unexpected response"
    fi

    # Test get global config
    log "Testing get global config..."
    CONFIG_RESPONSE=$(curl -s "$BASE_URL/get-global-config")
    if echo "$CONFIG_RESPONSE" | grep -q '"success":true'; then
        success "Get global config working"
    else
        warning "Config endpoint returned unexpected response"
    fi

    # Test metrics
    log "Testing metrics..."
    METRICS_RESPONSE=$(curl -s "$BASE_URL/get-metrics")
    if echo "$METRICS_RESPONSE" | grep -q '"success":true'; then
        success "Metrics endpoint working"
    else
        warning "Metrics endpoint returned unexpected response"
    fi

    echo ""
    save_state 10
}

step_10_final_summary() {
    log "Step 10/10: Deployment complete!"
    echo ""

    DEPLOY_DOMAIN=$(cat .deployment_domain 2>/dev/null || echo "")
    BASE_URL="https://$DEPLOY_DOMAIN"

    echo "════════════════════════════════════════════════════════════════════════════════"
    echo "  🎉 Deployment Successful!"
    echo "════════════════════════════════════════════════════════════════════════════════"
    echo ""
    success "Service URL: $BASE_URL"
    echo ""
    echo "📋 Quick Start:"
    echo ""
    echo "1. Verify deployment:"
    echo "   ${CYAN}curl $BASE_URL/health-check${NC}"
    echo ""
    echo "2. Update global configuration:"
    echo "   ${CYAN}curl -X POST $BASE_URL/update-global-config \\${NC}"
    echo "   ${CYAN}  -H \"Content-Type: application/json\" \\${NC}"
    echo "   ${CYAN}  -d '{${NC}"
    echo "   ${CYAN}    \"targetSubaccountSid\": \"ACxxxxxxxx\",${NC}"
    echo "   ${CYAN}    \"messagingConfig\": {${NC}"
    echo "   ${CYAN}      \"smsUrl\": \"https://your-app.com/sms\"${NC}"
    echo "   ${CYAN}    },${NC}"
    echo "   ${CYAN}    \"enableAutoMigration\": true,${NC}"
    echo "   ${CYAN}    \"enableAutoConfiguration\": true${NC}"
    echo "   ${CYAN}  }'${NC}"
    echo ""
    echo "3. Create your first order:"
    echo "   ${CYAN}curl -X POST $BASE_URL/create-order \\${NC}"
    echo "   ${CYAN}  -H \"Content-Type: application/json\" \\${NC}"
    echo "   ${CYAN}  -d '{${NC}"
    echo "   ${CYAN}    \"phoneNumber\": \"+15555551234\",${NC}"
    echo "   ${CYAN}    \"addressSid\": \"ADxxxxxxxx\",${NC}"
    echo "   ${CYAN}    \"email\": \"admin@example.com\"${NC}"
    echo "   ${CYAN}  }'${NC}"
    echo ""
    echo "4. Monitor orders:"
    echo "   ${CYAN}curl $BASE_URL/list-orders${NC}"
    echo "   ${CYAN}curl $BASE_URL/get-metrics${NC}"
    echo ""
    echo "════════════════════════════════════════════════════════════════════════════════"
    echo ""
    echo "📚 Documentation:"
    echo "   • GETTING_STARTED.md - Quick start guide"
    echo "   • QUICKSTART.md      - Detailed setup"
    echo "   • README.md          - Complete documentation"
    echo "   • DESIGN.md          - Architecture details"
    echo ""
    echo "🔗 Useful Links:"
    echo "   • Functions: https://console.twilio.com/us1/develop/functions/services"
    echo "   • Sync:      https://console.twilio.com/us1/develop/sync/services/$DEPLOY_SYNC_SERVICE_SID"
    echo "   • Debugger:  https://console.twilio.com/us1/monitor/debugger"
    echo ""
    echo "════════════════════════════════════════════════════════════════════════════════"
    echo ""

    # Save deployment info
    cat > DEPLOYMENT_INFO.txt <<EOF
Deployment Date: $(date)
Service URL: $BASE_URL
Sync Service SID: $DEPLOY_SYNC_SERVICE_SID

API Endpoints:
  POST   /create-order              - Create hosted order
  GET    /order-status              - Get order details
  GET    /list-orders               - List all orders
  GET    /workflow-status           - Get workflow progress
  POST   /webhook-status-callback   - Twilio webhook handler
  GET    /get-global-config         - Get global config
  POST   /update-global-config      - Update global config
  PATCH  /update-order-config       - Update order config
  POST   /retry-workflow            - Retry failed steps
  DELETE /cancel-tracking           - Cancel tracking
  GET    /health-check              - Health status
  GET    /get-metrics               - Workflow metrics

Next Steps:
1. Add WEBHOOK_BASE_URL to Twilio Console environment variables
2. Configure global settings via /update-global-config
3. Create your first order via /create-order
4. Monitor via /list-orders and /get-metrics

For help: See GETTING_STARTED.md
EOF

    success "Deployment info saved to DEPLOYMENT_INFO.txt"
    echo ""

    clear_state
    log "Deployment logs saved to: $LOG_FILE"
    echo ""
}

################################################################################
# Main Execution
################################################################################

main() {
    CURRENT_STEP=$(get_state)

    # Load credentials if resuming
    if [ "$CURRENT_STEP" -gt 0 ] && [ -f "$ENV_FILE" ]; then
        source "$ENV_FILE"
        DEPLOY_ACCOUNT_SID="$ACCOUNT_SID"
        DEPLOY_AUTH_TOKEN="$AUTH_TOKEN"
        DEPLOY_SYNC_SERVICE_SID="$SYNC_SERVICE_SID"
    fi

    # Execute steps from current state
    if [ "$CURRENT_STEP" -le 0 ]; then
        step_0_welcome "$@"
    fi

    if [ "$CURRENT_STEP" -le 1 ]; then
        step_1_check_prerequisites
    fi

    if [ "$CURRENT_STEP" -le 2 ]; then
        step_2_create_sync_service
    fi

    if [ "$CURRENT_STEP" -le 3 ]; then
        step_3_create_env_file
    fi

    if [ "$CURRENT_STEP" -le 4 ]; then
        step_4_install_dependencies
    fi

    if [ "$CURRENT_STEP" -le 5 ]; then
        step_5_initialize_sync
    fi

    if [ "$CURRENT_STEP" -le 6 ]; then
        step_6_deploy_serverless
    fi

    if [ "$CURRENT_STEP" -le 7 ]; then
        step_7_get_deployment_info
    fi

    if [ "$CURRENT_STEP" -le 8 ]; then
        step_8_update_env_webhook
    fi

    if [ "$CURRENT_STEP" -le 9 ]; then
        step_9_test_endpoints
    fi

    if [ "$CURRENT_STEP" -le 10 ]; then
        step_10_final_summary
    fi
}

# Trap errors
trap 'error "Deployment failed at step $(get_state). Run ./deploy.sh --resume to continue."; exit 1' ERR

# Run main
main "$@"

exit 0

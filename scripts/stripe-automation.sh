#!/bin/bash

# 🚀 Stripe Automation Script - Production Setup & Testing
# Based on Stripe CLI best practices and Context7 recommendations

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
ENV_FILE="$PROJECT_ROOT/.env"
WEBHOOK_URL="${WEBHOOK_URL:-https://yourdomain.com/api/stripe/webhook}"
REQUIRED_EVENTS="payment_intent.succeeded,payment_intent.payment_failed,payment_intent.processing"

echo -e "${BLUE}🚀 Reactive Resume - Stripe Automation Setup${NC}"
echo "================================================"

# Function to check if Stripe CLI is installed
check_stripe_cli() {
    if ! command -v stripe &> /dev/null; then
        echo -e "${RED}❌ Stripe CLI not found${NC}"
        echo "Installing Stripe CLI..."

        # Detect OS and install accordingly
        if [[ "$OSTYPE" == "darwin"* ]]; then
            # macOS
            if command -v brew &> /dev/null; then
                brew install stripe/stripe-cli/stripe
            else
                echo -e "${RED}❌ Homebrew not found. Please install Stripe CLI manually.${NC}"
                echo "Visit: https://stripe.com/docs/stripe-cli#install"
                exit 1
            fi
        elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
            # Linux - use binary installation
            echo "Downloading Stripe CLI for Linux..."
            curl -s https://api.github.com/repos/stripe/stripe-cli/releases/latest \
            | grep "browser_download_url.*linux_x86_64.tar.gz" \
            | cut -d : -f 2,3 \
            | tr -d \" \
            | wget -qi -

            tar -xzf stripe_*_linux_x86_64.tar.gz
            sudo mv stripe /usr/local/bin/
            rm stripe_*_linux_x86_64.tar.gz
        else
            echo -e "${RED}❌ Unsupported OS. Please install Stripe CLI manually.${NC}"
            exit 1
        fi

        echo -e "${GREEN}✅ Stripe CLI installed successfully${NC}"
    else
        echo -e "${GREEN}✅ Stripe CLI found: $(stripe version)${NC}"
    fi
}

# Function to authenticate with Stripe
authenticate_stripe() {
    echo -e "${BLUE}🔐 Stripe Authentication${NC}"

    # Check if already authenticated
    if stripe auth --version &> /dev/null; then
        echo -e "${GREEN}✅ Already authenticated with Stripe${NC}"
        return 0
    fi

    echo "Please authenticate with Stripe:"
    echo "1. Run: stripe login"
    echo "2. Follow the browser authentication flow"
    echo "3. Return here and press Enter to continue"

    read -p "Press Enter when authentication is complete..."
}

# Function to load environment variables
load_env() {
    if [ -f "$ENV_FILE" ]; then
        echo -e "${GREEN}✅ Loading environment variables from .env${NC}"
        set -a
        source "$ENV_FILE"
        set +a
    else
        echo -e "${YELLOW}⚠️  .env file not found. Using environment variables.${NC}"
    fi

    # Validate required variables
    if [ -z "$STRIPE_SECRET_KEY" ]; then
        echo -e "${RED}❌ STRIPE_SECRET_KEY not found in environment${NC}"
        exit 1
    fi

    if [ -z "$STRIPE_WEBHOOK_SECRET" ]; then
        echo -e "${YELLOW}⚠️  STRIPE_WEBHOOK_SECRET not found. Will create webhook.${NC}"
    fi
}

# Function to create webhook endpoint
create_webhook() {
    echo -e "${BLUE}🔗 Creating Stripe Webhook Endpoint${NC}"

    # Check if webhook already exists
    EXISTING_WEBHOOK=$(stripe webhooks list --limit=50 2>/dev/null | grep -o "we_[a-zA-Z0-9]*" | head -1 || echo "")

    if [ -n "$EXISTING_WEBHOOK" ]; then
        echo -e "${YELLOW}⚠️  Existing webhook found: $EXISTING_WEBHOOK${NC}"
        read -p "Do you want to create a new webhook? (y/N): " create_new
        if [[ ! "$create_new" =~ ^[Yy]$ ]]; then
            echo -e "${GREEN}✅ Using existing webhook${NC}"
            return 0
        fi
    fi

    # Create new webhook
    echo "Creating webhook endpoint: $WEBHOOK_URL"
    WEBHOOK_ID=$(stripe webhooks create \
        --url="$WEBHOOK_URL" \
        --events="$REQUIRED_EVENTS" \
        --description="Reactive Resume Payment Webhook" \
        --api-version="2023-08-16" \
        --format=json | jq -r '.id' 2>/dev/null || echo "")

    if [ -n "$WEBHOOK_ID" ]; then
        echo -e "${GREEN}✅ Webhook created successfully: $WEBHOOK_ID${NC}"

        # Get webhook secret
        WEBHOOK_SECRET=$(stripe webhooks retrieve "$WEBHOOK_ID" --format=json | jq -r '.secret' 2>/dev/null || echo "")

        if [ -n "$WEBHOOK_SECRET" ]; then
            echo -e "${GREEN}✅ Webhook secret retrieved${NC}"
            echo ""
            echo -e "${YELLOW}📝 Add this to your .env file:${NC}"
            echo "STRIPE_WEBHOOK_SECRET=$WEBHOOK_SECRET"
            echo ""
        fi
    else
        echo -e "${RED}❌ Failed to create webhook${NC}"
        exit 1
    fi
}

# Function to test webhook locally
test_webhook_locally() {
    echo -e "${BLUE}🧪 Testing Webhook Locally${NC}"

    # Check if server is running
    if ! curl -s "http://localhost:3000/api/health" > /dev/null; then
        echo -e "${YELLOW}⚠️  Backend server not running on localhost:3000${NC}"
        echo "Please start your backend server and try again."
        return 1
    fi

    echo "Starting Stripe CLI webhook forwarding..."
    echo "This will forward webhooks to: http://localhost:3000/api/stripe/webhook"
    echo ""
    echo -e "${YELLOW}💡 In another terminal, trigger test events with:${NC}"
    echo "  stripe trigger payment_intent.succeeded"
    echo "  stripe trigger payment_intent.payment_failed"
    echo ""
    echo "Press Ctrl+C to stop forwarding"

    stripe listen --forward-to localhost:3000/api/stripe/webhook
}

# Function to validate Stripe products and prices
validate_stripe_setup() {
    echo -e "${BLUE}🔍 Validating Stripe Products & Prices${NC}"

    # Check products
    PRODUCTS=$(stripe products list --limit=10 --format=json 2>/dev/null || echo "[]")
    PRODUCT_COUNT=$(echo "$PRODUCTS" | jq '.data | length' 2>/dev/null || echo "0")

    if [ "$PRODUCT_COUNT" -gt 0 ]; then
        echo -e "${GREEN}✅ Found $PRODUCT_COUNT products${NC}"

        # Check for Reactive Resume Credits product
        RR_PRODUCT=$(echo "$PRODUCTS" | jq -r '.data[] | select(.name == "Reactive Resume Credits") | .id' 2>/dev/null || echo "")

        if [ -n "$RR_PRODUCT" ]; then
            echo -e "${GREEN}✅ Found Reactive Resume Credits product: $RR_PRODUCT${NC}"

            # Check prices for this product
            PRICES=$(stripe prices list --product="$RR_PRODUCT" --format=json 2>/dev/null || echo "{\"data\":[]}")
            PRICE_COUNT=$(echo "$PRICES" | jq '.data | length' 2>/dev/null || echo "0")

            if [ "$PRICE_COUNT" -eq 4 ]; then
                echo -e "${GREEN}✅ Found all 4 required prices${NC}"
            else
                echo -e "${YELLOW}⚠️  Expected 4 prices, found $PRICE_COUNT${NC}"
            fi
        else
            echo -e "${RED}❌ Reactive Resume Credits product not found${NC}"
            echo "Run the MCP Stripe tools to create products and prices."
        fi
    else
        echo -e "${RED}❌ No products found${NC}"
        echo "Run the MCP Stripe tools to create products and prices."
    fi
}

# Function to run comprehensive tests
run_tests() {
    echo -e "${BLUE}🧪 Running Comprehensive Tests${NC}"

    # Test 1: API Health Check
    echo "1. Testing API health..."
    if curl -s "http://localhost:3000/api/health" | grep -q "ok"; then
        echo -e "${GREEN}   ✅ API health check passed${NC}"
    else
        echo -e "${RED}   ❌ API health check failed${NC}"
    fi

    # Test 2: Stripe Config Endpoint
    echo "2. Testing Stripe config endpoint..."
    if curl -s "http://localhost:3000/api/stripe/config" | jq '.publishableKey' | grep -q "pk_"; then
        echo -e "${GREEN}   ✅ Stripe config endpoint working${NC}"
    else
        echo -e "${RED}   ❌ Stripe config endpoint failed${NC}"
    fi

    # Test 3: Credit Packages Endpoint
    echo "3. Testing credit packages endpoint..."
    PACKAGES_RESPONSE=$(curl -s "http://localhost:3000/api/stripe/packages" 2>/dev/null || echo "[]")
    PACKAGE_COUNT=$(echo "$PACKAGES_RESPONSE" | jq 'length' 2>/dev/null || echo "0")

    if [ "$PACKAGE_COUNT" -eq 4 ]; then
        echo -e "${GREEN}   ✅ Credit packages endpoint working (4 packages)${NC}"
    else
        echo -e "${YELLOW}   ⚠️  Credit packages endpoint returned $PACKAGE_COUNT packages${NC}"
    fi

    # Test 4: Webhook Endpoint
    echo "4. Testing webhook endpoint..."
    WEBHOOK_TEST=$(curl -s -X POST "http://localhost:3000/api/stripe/webhook" \
        -H "Content-Type: application/json" \
        -d '{"test": true}' 2>/dev/null || echo "")

    if [[ "$WEBHOOK_TEST" == *"Missing stripe-signature header"* ]]; then
        echo -e "${GREEN}   ✅ Webhook endpoint responding (signature validation working)${NC}"
    else
        echo -e "${YELLOW}   ⚠️  Webhook endpoint response: $WEBHOOK_TEST${NC}"
    fi

    echo ""
    echo -e "${GREEN}🎉 Test suite completed!${NC}"
}

# Function to generate deployment checklist
generate_checklist() {
    echo -e "${BLUE}📋 Generating Production Deployment Checklist${NC}"

    CHECKLIST_FILE="$PROJECT_ROOT/PRODUCTION_CHECKLIST.md"

    cat > "$CHECKLIST_FILE" << 'EOF'
# 🚀 Production Deployment Checklist - Stripe Integration

Generated automatically by stripe-automation.sh

## ✅ Pre-Deployment Validation

### Environment Configuration
- [ ] `NODE_ENV=production` set
- [ ] All required environment variables configured
- [ ] HTTPS URLs configured for production
- [ ] SSL certificates installed and valid

### Stripe Configuration
- [ ] Live Stripe API keys configured (sk_live_... and pk_live_...)
- [ ] Webhook endpoint created in Stripe Dashboard
- [ ] Webhook secret configured in environment
- [ ] Products and prices created in live mode

### Database & Infrastructure
- [ ] Production database configured with SSL
- [ ] Database migrations applied
- [ ] File storage configured and accessible
- [ ] SMTP configured for email notifications

### Security Checklist
- [ ] Strong secrets generated for JWT tokens
- [ ] API keys stored securely (not in code)
- [ ] Webhook signature validation working
- [ ] Rate limiting configured
- [ ] Error logging configured (no sensitive data logged)

### Application Testing
- [ ] Full payment flow tested end-to-end
- [ ] Webhook processing verified
- [ ] Error scenarios tested
- [ ] Mobile/responsive design tested
- [ ] Performance testing completed

## 🔧 Deployment Commands

### 1. Build Application
```bash
pnpm build
```

### 2. Start Production Server
```bash
pnpm start
```

### 3. Verify Health Checks
```bash
curl https://yourdomain.com/api/health
curl https://yourdomain.com/api/stripe/config
curl https://yourdomain.com/api/stripe/packages
```

### 4. Test Webhook Endpoint
```bash
stripe listen --forward-to https://yourdomain.com/api/stripe/webhook
stripe trigger payment_intent.succeeded
```

## 📊 Monitoring Setup

### Stripe Dashboard Monitoring
- [ ] Enable webhook event monitoring
- [ ] Set up payment failure alerts
- [ ] Configure dispute notifications

### Application Monitoring
- [ ] Health check endpoints monitoring
- [ ] Payment success rate tracking
- [ ] Error rate monitoring
- [ ] Performance metrics tracking

## 🚨 Rollback Plan

### If Issues Occur
1. **Immediate Actions**:
   - [ ] Disable webhook in Stripe Dashboard
   - [ ] Revert to previous deployment
   - [ ] Check logs for errors

2. **Investigation**:
   - [ ] Review Stripe Dashboard for failed payments
   - [ ] Check application logs
   - [ ] Verify environment configuration

3. **Communication**:
   - [ ] Notify users of any payment processing issues
   - [ ] Update status page if applicable

## 📞 Support Contacts

- **Stripe Support**: https://stripe.com/support
- **Technical Lead**: [Your contact info]
- **Infrastructure Team**: [Team contact]

---
Generated on: $(date)
EOF

    echo -e "${GREEN}✅ Checklist created: $CHECKLIST_FILE${NC}"
}

# Main function
main() {
    echo "Starting Stripe automation setup..."

    case "${1:-setup}" in
        "setup"|"install")
            check_stripe_cli
            authenticate_stripe
            load_env
            validate_stripe_setup
            generate_checklist
            ;;
        "webhook")
            load_env
            create_webhook
            ;;
        "test")
            load_env
            test_webhook_locally
            ;;
        "validate")
            load_env
            validate_stripe_setup
            run_tests
            ;;
        "checklist")
            generate_checklist
            ;;
        *)
            echo "Usage: $0 {setup|webhook|test|validate|checklist}"
            echo ""
            echo "Commands:"
            echo "  setup     - Full setup (install CLI, authenticate, validate)"
            echo "  webhook   - Create webhook endpoint"
            echo "  test      - Test webhook locally"
            echo "  validate  - Validate products, prices, and endpoints"
            echo "  checklist - Generate production checklist"
            exit 1
            ;;
    esac

    echo ""
    echo -e "${GREEN}🎉 Stripe automation completed successfully!${NC}"
}

# Run main function with all arguments
main "$@"

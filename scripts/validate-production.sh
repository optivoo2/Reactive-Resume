#!/bin/bash

# 🚀 Minimal Production Validation - Stripe Integration
# Uses only existing tools, no new dependencies

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m'

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
ENV_FILE="$PROJECT_ROOT/.env"

echo -e "${BLUE}🚀 Production Readiness Validation${NC}"
echo "================================="

# Function to check environment variables
check_environment() {
    echo -e "${BLUE}🔍 Checking Environment Configuration${NC}"

    local missing_vars=()
    local required_vars=(
        "STRIPE_SECRET_KEY"
        "STRIPE_PUBLISHABLE_KEY"
        "STRIPE_WEBHOOK_SECRET"
        "DATABASE_URL"
        "ACCESS_TOKEN_SECRET"
        "REFRESH_TOKEN_SECRET"
    )

    # Load .env if exists
    if [ -f "$ENV_FILE" ]; then
        set -a
        source "$ENV_FILE"
        set +a
        echo -e "${GREEN}✅ .env file loaded${NC}"
    fi

    # Check each required variable
    for var in "${required_vars[@]}"; do
        if [ -z "${!var}" ]; then
            missing_vars+=("$var")
        else
            # Mask sensitive values
            if [[ "$var" == *"SECRET"* ]] || [[ "$var" == *"KEY"* ]]; then
                echo -e "  ✅ $var: [CONFIGURED]"
            else
                echo -e "  ✅ $var: ${!var}"
            fi
        fi
    done

    if [ ${#missing_vars[@]} -eq 0 ]; then
        echo -e "${GREEN}✅ All required environment variables configured${NC}"
        return 0
    else
        echo -e "${RED}❌ Missing required variables:${NC}"
        for var in "${missing_vars[@]}"; do
            echo -e "  - $var"
        done
        return 1
    fi
}

# Function to validate Stripe keys
validate_stripe_keys() {
    echo -e "${BLUE}🔑 Validating Stripe API Keys${NC}"

    # Check key format
    if [[ "$STRIPE_SECRET_KEY" =~ ^sk_test_ ]]; then
        echo -e "${YELLOW}⚠️  Using TEST Stripe key - make sure this is intentional${NC}"
    elif [[ "$STRIPE_SECRET_KEY" =~ ^sk_live_ ]]; then
        echo -e "${GREEN}✅ Using LIVE Stripe key${NC}"
    else
        echo -e "${RED}❌ Invalid Stripe secret key format${NC}"
        return 1
    fi

    if [[ "$STRIPE_PUBLISHABLE_KEY" =~ ^pk_test_ ]]; then
        echo -e "${YELLOW}⚠️  Using TEST publishable key - make sure this is intentional${NC}"
    elif [[ "$STRIPE_PUBLISHABLE_KEY" =~ ^pk_live_ ]]; then
        echo -e "${GREEN}✅ Using LIVE publishable key${NC}"
    else
        echo -e "${RED}❌ Invalid Stripe publishable key format${NC}"
        return 1
    fi

    # Check webhook secret format
    if [[ "$STRIPE_WEBHOOK_SECRET" =~ ^whsec_ ]]; then
        echo -e "${GREEN}✅ Webhook secret format valid${NC}"
    else
        echo -e "${RED}❌ Invalid webhook secret format${NC}"
        return 1
    fi
}

# Function to check application health
check_application_health() {
    echo -e "${BLUE}🏥 Checking Application Health${NC}"

    local base_url="${1:-http://localhost:3000}"

    # Check if app is running
    if ! curl -s "$base_url/api/health" > /dev/null 2>&1; then
        echo -e "${RED}❌ Application not responding at $base_url${NC}"
        echo "Start your application with: pnpm start"
        return 1
    fi

    echo -e "${GREEN}✅ Application responding${NC}"

    # Test critical endpoints
    local endpoints=(
        "/api/health"
        "/api/stripe/config"
        "/api/stripe/packages"
    )

    for endpoint in "${endpoints[@]}"; do
        local url="$base_url$endpoint"
        local response=$(curl -s "$url" 2>/dev/null || echo "ERROR")

        if [[ "$response" == "ERROR" ]]; then
            echo -e "${RED}❌ Endpoint failed: $endpoint${NC}"
            return 1
        else
            echo -e "${GREEN}✅ Endpoint working: $endpoint${NC}"
        fi
    done
}

# Function to validate database connection
check_database() {
    echo -e "${BLUE}🗄️  Checking Database Connection${NC}"

    # Try to connect to database using existing tools
    if command -v psql > /dev/null 2>&1; then
        if psql "$DATABASE_URL" -c "SELECT 1;" > /dev/null 2>&1; then
            echo -e "${GREEN}✅ Database connection successful${NC}"
        else
            echo -e "${RED}❌ Database connection failed${NC}"
            return 1
        fi
    else
        echo -e "${YELLOW}⚠️  psql not available, skipping direct database test${NC}"
    fi
}

# Function to check build status
check_build() {
    echo -e "${BLUE}🏗️  Checking Build Status${NC}"

    # Check if build artifacts exist
    if [ -d "$PROJECT_ROOT/dist" ]; then
        echo -e "${GREEN}✅ Build artifacts found${NC}"
    else
        echo -e "${YELLOW}⚠️  No build artifacts found. Run: pnpm build${NC}"
    fi

    # Run TypeScript check
    if command -v pnpm > /dev/null 2>&1; then
        echo "Running TypeScript validation..."
        if pnpm typecheck > /dev/null 2>&1; then
            echo -e "${GREEN}✅ TypeScript validation passed${NC}"
        else
            echo -e "${RED}❌ TypeScript validation failed${NC}"
            return 1
        fi
    fi
}

# Function to test webhook endpoint
test_webhook_endpoint() {
    echo -e "${BLUE}🔗 Testing Webhook Endpoint${NC}"

    local base_url="${1:-http://localhost:3000}"
    local webhook_url="$base_url/api/stripe/webhook"

    # Test webhook endpoint (expect signature validation error)
    local response=$(curl -s -X POST "$webhook_url" \
        -H "Content-Type: application/json" \
        -d '{"test": true}' 2>/dev/null || echo "ERROR")

    if [[ "$response" == *"Missing stripe-signature"* ]] || [[ "$response" == *"signature"* ]]; then
        echo -e "${GREEN}✅ Webhook endpoint responding with signature validation${NC}"
    elif [[ "$response" == "ERROR" ]]; then
        echo -e "${RED}❌ Webhook endpoint not accessible${NC}"
        return 1
    else
        echo -e "${YELLOW}⚠️  Webhook endpoint response: $response${NC}"
    fi
}

# Function to generate deployment summary
generate_summary() {
    echo -e "${BLUE}📋 Production Readiness Summary${NC}"
    echo "==============================="

    cat << EOF

🚀 DEPLOYMENT COMMANDS:

1. Build for production:
   pnpm build

2. Start production server:
   pnpm start

3. Test endpoints:
   curl https://yourdomain.com/api/health
   curl https://yourdomain.com/api/stripe/config

📋 STRIPE DASHBOARD SETUP:

1. Go to: https://dashboard.stripe.com/webhooks
2. Add endpoint: https://yourdomain.com/api/stripe/webhook
3. Select events: payment_intent.succeeded, payment_intent.payment_failed
4. Copy webhook secret to environment variables

🔍 MONITORING:

- Health: https://yourdomain.com/api/health
- Stripe Config: https://yourdomain.com/api/stripe/config
- Credit Packages: https://yourdomain.com/api/stripe/packages

EOF

    echo -e "${GREEN}🎉 Validation Complete!${NC}"
}

# Main execution
main() {
    local exit_code=0
    local base_url="${1:-http://localhost:3000}"

    # Run all checks
    check_environment || exit_code=1

    if [ $exit_code -eq 0 ]; then
        validate_stripe_keys || exit_code=1
    fi

    check_build || exit_code=1
    check_database || exit_code=1
    check_application_health "$base_url" || exit_code=1
    test_webhook_endpoint "$base_url" || exit_code=1

    echo ""
    if [ $exit_code -eq 0 ]; then
        echo -e "${GREEN}🎉 ALL CHECKS PASSED - READY FOR PRODUCTION!${NC}"
        generate_summary
    else
        echo -e "${RED}❌ SOME CHECKS FAILED - PLEASE FIX ISSUES BEFORE DEPLOYMENT${NC}"
    fi

    return $exit_code
}

# Handle command line arguments
case "${1:-validate}" in
    "validate"|"check")
        main "${2:-http://localhost:3000}"
        ;;
    "env")
        check_environment
        ;;
    "health")
        check_application_health "${2:-http://localhost:3000}"
        ;;
    *)
        echo "Usage: $0 {validate|env|health} [base_url]"
        echo ""
        echo "Commands:"
        echo "  validate  - Run all production readiness checks"
        echo "  env       - Check environment variables only"
        echo "  health    - Check application health only"
        echo ""
        echo "Optional base_url (default: http://localhost:3000)"
        exit 1
        ;;
esac

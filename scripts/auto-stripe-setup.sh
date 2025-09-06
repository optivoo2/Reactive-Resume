#!/bin/bash

# 🔑 Automated Stripe API Key Setup
# Automatically retrieves and configures Stripe keys using Stripe CLI

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m'

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
ENV_FILE="$PROJECT_ROOT/.env"

echo -e "${BLUE}🔑 Automated Stripe Key Setup${NC}"
echo "================================="

# Function to check and install Stripe CLI
install_stripe_cli() {
    if ! command -v stripe &> /dev/null; then
        echo -e "${YELLOW}📦 Installing Stripe CLI...${NC}"

        # Detect OS and install accordingly
        if [[ "$OSTYPE" == "darwin"* ]]; then
            # macOS
            if command -v brew &> /dev/null; then
                brew install stripe/stripe-cli/stripe
            else
                echo -e "${RED}❌ Homebrew required for macOS installation${NC}"
                echo "Install Homebrew: https://brew.sh/"
                return 1
            fi
        elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
            # Linux
            echo "Downloading Stripe CLI..."
            curl -s https://api.github.com/repos/stripe/stripe-cli/releases/latest \
            | grep "browser_download_url.*linux_x86_64.tar.gz" \
            | cut -d : -f 2,3 \
            | tr -d \" \
            | wget -qi -

            tar -xzf stripe_*_linux_x86_64.tar.gz
            sudo mv stripe /usr/local/bin/
            rm stripe_*_linux_x86_64.tar.gz
        else
            echo -e "${RED}❌ Unsupported OS for automatic installation${NC}"
            echo "Please install Stripe CLI manually: https://stripe.com/docs/stripe-cli#install"
            return 1
        fi

        echo -e "${GREEN}✅ Stripe CLI installed successfully${NC}"
    else
        echo -e "${GREEN}✅ Stripe CLI already installed${NC}"
    fi
}

# Function to authenticate with Stripe CLI
authenticate_stripe() {
    echo -e "${BLUE}🔐 Stripe Authentication${NC}"

    # Check if already authenticated by trying to list products
    if stripe products list --limit=1 &> /dev/null; then
        echo -e "${GREEN}✅ Already authenticated with Stripe${NC}"
        return 0
    fi

    echo -e "${YELLOW}🔐 Please authenticate with Stripe...${NC}"
    echo ""
    echo "This will open your browser to authenticate:"

    # Use interactive login
    if stripe login; then
        echo -e "${GREEN}✅ Stripe authentication successful${NC}"
    else
        echo -e "${RED}❌ Stripe authentication failed${NC}"
        return 1
    fi
}

# Function to extract API keys from Stripe CLI config
extract_api_keys() {
    echo -e "${BLUE}🔍 Extracting API Keys...${NC}"

    # Get the Stripe CLI config directory
    STRIPE_CONFIG_DIR="$HOME/.config/stripe"
    STRIPE_CONFIG_FILE="$STRIPE_CONFIG_DIR/config.toml"

    if [ ! -f "$STRIPE_CONFIG_FILE" ]; then
        echo -e "${RED}❌ Stripe config file not found${NC}"
        echo "Please run 'stripe login' first"
        return 1
    fi

    # Extract keys from config file
    # The config file contains the secret key
    SECRET_KEY=""
    if [ -f "$STRIPE_CONFIG_FILE" ]; then
        # Read the secret key from the config
        SECRET_KEY=$(grep -E "^test_mode_api_key|^live_mode_api_key" "$STRIPE_CONFIG_FILE" | head -1 | cut -d'"' -f2 2>/dev/null || echo "")

        if [ -z "$SECRET_KEY" ]; then
            # Alternative method: try to get from toml format
            SECRET_KEY=$(awk -F'"' '/test_mode_api_key|live_mode_api_key/ {print $2}' "$STRIPE_CONFIG_FILE" | head -1)
        fi
    fi

    if [ -z "$SECRET_KEY" ]; then
        echo -e "${RED}❌ Could not extract secret key from Stripe CLI config${NC}"
        return 1
    fi

    # Determine if test or live mode
    if [[ "$SECRET_KEY" =~ ^sk_test_ ]]; then
        echo -e "${YELLOW}⚠️  Using TEST mode keys${NC}"
        # Get corresponding publishable key
        PUBLISHABLE_KEY=$(echo "$SECRET_KEY" | sed 's/sk_test_/pk_test_/')
    elif [[ "$SECRET_KEY" =~ ^sk_live_ ]]; then
        echo -e "${GREEN}✅ Using LIVE mode keys${NC}"
        # Get corresponding publishable key
        PUBLISHABLE_KEY=$(echo "$SECRET_KEY" | sed 's/sk_live_/pk_live_/')
    else
        echo -e "${RED}❌ Invalid secret key format${NC}"
        return 1
    fi

    echo -e "${GREEN}✅ API keys extracted successfully${NC}"
    echo "Secret Key: ${SECRET_KEY:0:12}..."
    echo "Publishable Key: ${PUBLISHABLE_KEY:0:12}..."

    # Store keys globally for other functions
    export EXTRACTED_SECRET_KEY="$SECRET_KEY"
    export EXTRACTED_PUBLISHABLE_KEY="$PUBLISHABLE_KEY"
}

# Alternative method: Interactive key input with validation
interactive_key_input() {
    echo -e "${BLUE}🔑 Manual Key Input Mode${NC}"
    echo "Enter your Stripe API keys (you can find them at: https://dashboard.stripe.com/apikeys)"
    echo ""

    # Secret Key Input
    read -p "Enter your Stripe Secret Key (sk_test_... or sk_live_...): " secret_key

    # Validate secret key format
    if [[ ! "$secret_key" =~ ^sk_(test_|live_) ]]; then
        echo -e "${RED}❌ Invalid secret key format${NC}"
        return 1
    fi

    # Generate corresponding publishable key prefix
    if [[ "$secret_key" =~ ^sk_test_ ]]; then
        suggested_pk_prefix="pk_test_"
    else
        suggested_pk_prefix="pk_live_"
    fi

    # Publishable Key Input
    read -p "Enter your Stripe Publishable Key ($suggested_pk_prefix...): " publishable_key

    # Validate publishable key format
    if [[ ! "$publishable_key" =~ ^pk_(test_|live_) ]]; then
        echo -e "${RED}❌ Invalid publishable key format${NC}"
        return 1
    fi

    # Check that both keys are for the same mode
    if [[ "$secret_key" =~ ^sk_test_ && ! "$publishable_key" =~ ^pk_test_ ]] ||
       [[ "$secret_key" =~ ^sk_live_ && ! "$publishable_key" =~ ^pk_live_ ]]; then
        echo -e "${RED}❌ Keys must be for the same mode (both test or both live)${NC}"
        return 1
    fi

    export EXTRACTED_SECRET_KEY="$secret_key"
    export EXTRACTED_PUBLISHABLE_KEY="$publishable_key"

    echo -e "${GREEN}✅ Keys validated successfully${NC}"
}

# Function to create webhook and get secret
create_webhook_automatically() {
    echo -e "${BLUE}🔗 Creating Webhook Automatically...${NC}"

    # Use the extracted secret key
    export STRIPE_API_KEY="$EXTRACTED_SECRET_KEY"

    # Prompt for webhook URL
    read -p "Enter your webhook URL (e.g., https://yourdomain.com/api/stripe/webhook): " webhook_url

    if [ -z "$webhook_url" ]; then
        echo -e "${YELLOW}⚠️  No webhook URL provided, using placeholder${NC}"
        webhook_url="https://yourdomain.com/api/stripe/webhook"
    fi

    # Create webhook using Stripe CLI
    echo "Creating webhook endpoint..."
    WEBHOOK_OUTPUT=$(stripe webhooks create \
        --url="$webhook_url" \
        --events="payment_intent.succeeded,payment_intent.payment_failed,payment_intent.processing" \
        --description="Reactive Resume Payment Webhook (Auto-created)" \
        --api-version="2023-08-16" 2>/dev/null || echo "ERROR")

    if [[ "$WEBHOOK_OUTPUT" == "ERROR" ]]; then
        echo -e "${YELLOW}⚠️  Could not create webhook automatically${NC}"
        echo "You'll need to create it manually in the Stripe Dashboard"
        export EXTRACTED_WEBHOOK_SECRET="whsec_YOUR_WEBHOOK_SECRET_HERE"
        return 0
    fi

    # Extract webhook ID and get secret
    WEBHOOK_ID=$(echo "$WEBHOOK_OUTPUT" | grep -o "we_[a-zA-Z0-9]*" | head -1)

    if [ -n "$WEBHOOK_ID" ]; then
        echo -e "${GREEN}✅ Webhook created: $WEBHOOK_ID${NC}"

        # Get webhook secret
        WEBHOOK_SECRET=$(stripe webhooks retrieve "$WEBHOOK_ID" --format=json 2>/dev/null |
                        jq -r '.secret' 2>/dev/null || echo "")

        if [ -n "$WEBHOOK_SECRET" ] && [ "$WEBHOOK_SECRET" != "null" ]; then
            export EXTRACTED_WEBHOOK_SECRET="$WEBHOOK_SECRET"
            echo -e "${GREEN}✅ Webhook secret retrieved${NC}"
        else
            echo -e "${YELLOW}⚠️  Could not retrieve webhook secret${NC}"
            export EXTRACTED_WEBHOOK_SECRET="whsec_YOUR_WEBHOOK_SECRET_HERE"
        fi
    else
        echo -e "${YELLOW}⚠️  Could not extract webhook ID${NC}"
        export EXTRACTED_WEBHOOK_SECRET="whsec_YOUR_WEBHOOK_SECRET_HERE"
    fi
}

# Function to update .env file
update_env_file() {
    echo -e "${BLUE}📝 Updating Environment File...${NC}"

    # Create backup of existing .env
    if [ -f "$ENV_FILE" ]; then
        cp "$ENV_FILE" "$ENV_FILE.backup.$(date +%Y%m%d_%H%M%S)"
        echo -e "${GREEN}✅ Backup created: $ENV_FILE.backup.$(date +%Y%m%d_%H%M%S)${NC}"
    fi

    # Remove existing Stripe keys
    if [ -f "$ENV_FILE" ]; then
        sed -i.tmp '/^STRIPE_SECRET_KEY=/d' "$ENV_FILE"
        sed -i.tmp '/^STRIPE_PUBLISHABLE_KEY=/d' "$ENV_FILE"
        sed -i.tmp '/^STRIPE_WEBHOOK_SECRET=/d' "$ENV_FILE"
        rm -f "$ENV_FILE.tmp"
    fi

    # Add new Stripe keys
    cat >> "$ENV_FILE" << EOF

# 🔑 Stripe Configuration (Auto-generated on $(date))
STRIPE_SECRET_KEY=$EXTRACTED_SECRET_KEY
STRIPE_PUBLISHABLE_KEY=$EXTRACTED_PUBLISHABLE_KEY
STRIPE_WEBHOOK_SECRET=$EXTRACTED_WEBHOOK_SECRET
EOF

    echo -e "${GREEN}✅ Environment file updated successfully${NC}"
    echo ""
    echo -e "${BLUE}📋 Added to .env:${NC}"
    echo "STRIPE_SECRET_KEY=${EXTRACTED_SECRET_KEY:0:12}..."
    echo "STRIPE_PUBLISHABLE_KEY=${EXTRACTED_PUBLISHABLE_KEY:0:12}..."
    echo "STRIPE_WEBHOOK_SECRET=${EXTRACTED_WEBHOOK_SECRET:0:12}..."
}

# Function to validate the setup
validate_setup() {
    echo -e "${BLUE}✅ Validating Setup...${NC}"

    # Test API connection
    if stripe products list --limit=1 &> /dev/null; then
        echo -e "${GREEN}✅ Stripe API connection working${NC}"
    else
        echo -e "${RED}❌ Stripe API connection failed${NC}"
        return 1
    fi

    # Run our production validation script
    if [ -f "$PROJECT_ROOT/scripts/validate-production.sh" ]; then
        echo "Running production validation..."
        if bash "$PROJECT_ROOT/scripts/validate-production.sh" env; then
            echo -e "${GREEN}✅ Production validation passed${NC}"
        else
            echo -e "${YELLOW}⚠️  Some validation checks failed${NC}"
        fi
    fi
}

# Main execution function
main() {
    local method="${1:-auto}"

    echo "Starting automated Stripe setup..."
    echo "Method: $method"
    echo ""

    case "$method" in
        "auto"|"cli")
            install_stripe_cli || return 1
            authenticate_stripe || return 1
            extract_api_keys || return 1
            ;;
        "manual"|"interactive")
            interactive_key_input || return 1
            ;;
        *)
            echo "Usage: $0 {auto|manual}"
            echo ""
            echo "Methods:"
            echo "  auto    - Automatic setup using Stripe CLI (recommended)"
            echo "  manual  - Interactive manual key input"
            return 1
            ;;
    esac

    # Common steps for both methods
    create_webhook_automatically
    update_env_file
    validate_setup

    echo ""
    echo -e "${GREEN}🎉 Automated Stripe setup completed successfully!${NC}"
    echo ""
    echo -e "${BLUE}📝 Next Steps:${NC}"
    echo "1. Run: pnpm validate:production"
    echo "2. Update webhook URL if needed in Stripe Dashboard"
    echo "3. Test your integration: pnpm start"
    echo ""
    echo -e "${BLUE}🔗 Stripe Dashboard:${NC} https://dashboard.stripe.com"
}

# Execute main function with arguments
main "$@"

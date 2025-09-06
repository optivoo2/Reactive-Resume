#!/bin/bash

# 🚀 Reactive Resume - Production Deployment Script
# This script handles safe production deployment with proper checks

set -e  # Exit on any error

echo "🚀 Starting Reactive Resume Production Deployment..."

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Step 1: Validate environment
print_status "🔍 Validating production environment..."

if [ ! -f ".env" ]; then
    print_error "❌ .env file not found! Please create it using PRODUCTION_ENV_TEMPLATE.md"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | sed 's/v//')
REQUIRED_VERSION="22.13.1"

if ! npx semver -r ">=${REQUIRED_VERSION}" "${NODE_VERSION}" >/dev/null 2>&1; then
    print_error "❌ Node.js version ${NODE_VERSION} is not supported. Required: >=${REQUIRED_VERSION}"
    exit 1
fi

print_success "✅ Node.js version ${NODE_VERSION} is compatible"

# Step 2: Install dependencies
print_status "📦 Installing production dependencies..."
pnpm install --frozen-lockfile

# Step 3: Generate Prisma client
print_status "🗄️ Generating Prisma client..."
pnpm prisma:generate

# Step 4: Run database migrations
print_status "📊 Running database migrations..."
if ! pnpm prisma:migrate; then
    print_error "❌ Database migration failed!"
    print_warning "Please check your DATABASE_URL and database connectivity"
    exit 1
fi

print_success "✅ Database migrations completed"

# Step 5: Build application
print_status "🔨 Building application for production..."
if ! pnpm build; then
    print_error "❌ Build failed!"
    exit 1
fi

print_success "✅ Build completed successfully"

# Step 6: Run tests
print_status "🧪 Running tests..."
if ! pnpm test; then
    print_error "❌ Tests failed!"
    exit 1
fi

print_success "✅ All tests passed"

# Step 7: Health check
print_status "🏥 Running health checks..."

# Check if required environment variables are set
REQUIRED_VARS=(
    "DATABASE_URL"
    "ACCESS_TOKEN_SECRET"
    "REFRESH_TOKEN_SECRET"
    "PUBLIC_URL"
    "STORAGE_URL"
)

for var in "${REQUIRED_VARS[@]}"; do
    if [ -z "${!var}" ]; then
        print_error "❌ Required environment variable $var is not set"
        exit 1
    fi
done

print_success "✅ All required environment variables are set"

# Step 8: Start application in background for health check
print_status "🚀 Starting application for health check..."
pnpm start &
APP_PID=$!

# Wait for app to start
sleep 10

# Check if app is responding
if curl -f http://localhost:3000/api/health >/dev/null 2>&1; then
    print_success "✅ Health check passed - application is responding"
else
    print_error "❌ Health check failed - application is not responding"
    kill $APP_PID
    exit 1
fi

# Kill the test instance
kill $APP_PID

print_success "🎉 Production deployment validation completed successfully!"
print_status "📋 Next steps:"
echo "   1. Set up reverse proxy (nginx/Apache) with SSL"
echo "   2. Configure domain DNS"
echo "   3. Set up monitoring and alerts"
echo "   4. Run: pnpm start (or use PM2/systemd for process management)"
echo ""
print_success "✅ Ready for production deployment!"

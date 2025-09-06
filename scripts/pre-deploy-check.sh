#!/bin/bash

# Pre-Deployment Validation Script
# This script MUST pass before any deployment

set -e  # Exit on any error

echo "🚀 Starting Pre-Deployment Validation..."
echo "========================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Track failures
FAILED=0

# Function to check command result
check_result() {
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ $1 passed${NC}"
    else
        echo -e "${RED}❌ $1 failed${NC}"
        FAILED=1
    fi
}

# 1. TypeScript Compilation
echo -e "\n📝 Checking TypeScript..."
pnpm typecheck 2>/dev/null
check_result "TypeScript compilation"

# 2. Linting
echo -e "\n🔍 Running ESLint..."
pnpm lint 2>/dev/null
check_result "ESLint"

# 3. Unit Tests
echo -e "\n🧪 Running tests..."
pnpm test 2>/dev/null
check_result "Unit tests"

# 4. Build Project
echo -e "\n🔨 Building project..."
pnpm build 2>/dev/null
check_result "Build"

# 5. Security Audit
echo -e "\n🔒 Running security audit..."
pnpm audit --audit-level=high 2>/dev/null
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ No high/critical vulnerabilities${NC}"
else
    echo -e "${YELLOW}⚠️  Security vulnerabilities found (non-blocking)${NC}"
fi

# 6. Check for console.log statements
echo -e "\n🚫 Checking for console.log statements..."
CONSOLE_COUNT=$(grep -r "console\.log" --include="*.ts" --include="*.tsx" apps/ libs/ 2>/dev/null | grep -v "// eslint-disable" | wc -l)
if [ $CONSOLE_COUNT -eq 0 ]; then
    echo -e "${GREEN}✅ No console.log statements found${NC}"
else
    echo -e "${RED}❌ Found $CONSOLE_COUNT console.log statements${NC}"
    FAILED=1
fi

# 7. Check for hardcoded credentials
echo -e "\n🔐 Checking for hardcoded credentials..."
CRED_PATTERNS="password.*=|api_key.*=|secret.*=|token.*=|PRIVATE_KEY.*="
CRED_COUNT=$(grep -rE "$CRED_PATTERNS" --include="*.ts" --include="*.tsx" apps/ libs/ 2>/dev/null | grep -v ".env" | wc -l)
if [ $CRED_COUNT -eq 0 ]; then
    echo -e "${GREEN}✅ No hardcoded credentials found${NC}"
else
    echo -e "${RED}❌ Found potential hardcoded credentials${NC}"
    FAILED=1
fi

# 8. Database Migration Check
echo -e "\n💾 Checking database migrations..."
pnpm prisma migrate status 2>/dev/null
check_result "Database migration status"

# 9. Check if single source of truth is updated
echo -e "\n📋 Checking Single Source of Truth..."
if [ -f "AI_AGENT_SINGLE_SOURCE_OF_TRUTH.md" ]; then
    LAST_MODIFIED=$(date -r AI_AGENT_SINGLE_SOURCE_OF_TRUTH.md +%s)
    CURRENT_TIME=$(date +%s)
    DIFF=$((CURRENT_TIME - LAST_MODIFIED))

    if [ $DIFF -gt 86400 ]; then  # More than 24 hours
        echo -e "${YELLOW}⚠️  Single Source of Truth not updated in 24+ hours${NC}"
    else
        echo -e "${GREEN}✅ Single Source of Truth recently updated${NC}"
    fi
else
    echo -e "${RED}❌ Single Source of Truth document not found${NC}"
    FAILED=1
fi

# Final Report
echo -e "\n========================================"
if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ All deployment checks passed!${NC}"
    echo -e "${GREEN}🚀 Ready for deployment${NC}"
    exit 0
else
    echo -e "${RED}❌ Deployment validation failed${NC}"
    echo -e "${RED}Please fix the issues above before deploying${NC}"
    exit 1
fi

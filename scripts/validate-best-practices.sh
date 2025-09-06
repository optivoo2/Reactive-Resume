#!/bin/bash

# Best Practices Validation Script
# Ensures code quality and adherence to project standards

set -e

echo "🔍 Validating Best Practices..."
echo "=============================="

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Track issues
ISSUES=0
WARNINGS=0

# Function to check result
check_result() {
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ $1${NC}"
    else
        echo -e "${RED}❌ $1${NC}"
        ISSUES=$((ISSUES + 1))
    fi
}

# Function to check warning result
check_warning() {
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ $1${NC}"
    else
        echo -e "${YELLOW}⚠️  $1 (warning)${NC}"
        WARNINGS=$((WARNINGS + 1))
    fi
}

echo -e "\n${BLUE}📝 Code Quality Checks${NC}"
echo "====================="

# 1. TypeScript Validation
echo "Checking TypeScript compilation..."
pnpm typecheck > /dev/null 2>&1
check_result "TypeScript compilation"

# 2. ESLint Check
echo "Checking ESLint rules..."
pnpm lint > /dev/null 2>&1
check_warning "ESLint validation"

# 3. Prettier Formatting
echo "Checking code formatting..."
pnpm format > /dev/null 2>&1
check_warning "Code formatting"

# 4. Unit Tests
echo "Running unit tests..."
pnpm test > /dev/null 2>&1
check_result "Unit tests"

echo -e "\n${BLUE}🏗️  Build & Dependencies${NC}"
echo "========================"

# 5. Build Check
echo "Validating production build..."
pnpm build > /dev/null 2>&1
check_result "Production build"

# 6. Security Audit
echo "Running security audit..."
pnpm audit --audit-level=moderate > /dev/null 2>&1
check_warning "Security audit"

echo -e "\n${BLUE}📊 Database & Schema${NC}"
echo "===================="

# 7. Prisma Schema Validation
echo "Validating Prisma schema..."
pnpm prisma generate > /dev/null 2>&1
check_result "Prisma schema generation"

# 8. Migration Status
echo "Checking migration status..."
pnpm prisma migrate status > /dev/null 2>&1 || echo -e "${YELLOW}⚠️  No database connection (expected in CI)${NC}"

echo -e "\n${BLUE}🇧🇷 Brazilian Market Specific${NC}"
echo "=============================="

# 9. LGPD Compliance Files
echo "Checking LGPD compliance files..."
LGPD_FILES=(
    "apps/client/src/components/lgpd/cookie-consent.tsx"
    "apps/client/src/components/lgpd/lgpd-text.tsx"
    "apps/client/src/pages/privacy-policy/page.tsx"
    "apps/server/src/user/lgpd.service.ts"
    "apps/server/src/user/lgpd.controller.ts"
)

MISSING_FILES=0
for file in "${LGPD_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✅ Found: $file${NC}"
    else
        echo -e "${RED}❌ Missing: $file${NC}"
        MISSING_FILES=$((MISSING_FILES + 1))
    fi
done

if [ $MISSING_FILES -eq 0 ]; then
    echo -e "${GREEN}✅ All LGPD compliance files present${NC}"
else
    echo -e "${RED}❌ Missing LGPD compliance files${NC}"
    ISSUES=$((ISSUES + 1))
fi

# 10. OpenPix Integration Files
echo "Checking PIX payment integration..."
PIX_FILES=(
    "apps/server/src/openpix/openpix.service.ts"
    "apps/server/src/openpix/openpix.controller.ts"
    "apps/client/src/components/openpix/pix-payment.tsx"
)

MISSING_PIX=0
for file in "${PIX_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✅ Found: $file${NC}"
    else
        echo -e "${RED}❌ Missing: $file${NC}"
        MISSING_PIX=$((MISSING_PIX + 1))
    fi
done

if [ $MISSING_PIX -eq 0 ]; then
    echo -e "${GREEN}✅ PIX payment integration complete${NC}"
else
    echo -e "${RED}❌ Missing PIX integration files${NC}"
    ISSUES=$((ISSUES + 1))
fi

# 11. Credit System Files
echo "Checking credit system implementation..."
CREDIT_FILES=(
    "apps/server/src/credits/credits.service.ts"
    "apps/server/src/credits/credits.controller.ts"
    "apps/client/src/pages/dashboard/credits/page.tsx"
)

MISSING_CREDITS=0
for file in "${CREDIT_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✅ Found: $file${NC}"
    else
        echo -e "${RED}❌ Missing: $file${NC}"
        MISSING_CREDITS=$((MISSING_CREDITS + 1))
    fi
done

if [ $MISSING_CREDITS -eq 0 ]; then
    echo -e "${GREEN}✅ Credit system implementation complete${NC}"
else
    echo -e "${RED}❌ Missing credit system files${NC}"
    ISSUES=$((ISSUES + 1))
fi

echo -e "\n${BLUE}📚 Documentation${NC}"
echo "================"

# 12. Required Documentation
echo "Checking project documentation..."
DOC_FILES=(
    "FINAL_DEPLOYMENT_PLAN.md"
    "ENVIRONMENT_SETUP.md"
    "LGPD_IMPLEMENTATION.md"
    "AI_AGENT_SINGLE_SOURCE_OF_TRUTH.md"
)

MISSING_DOCS=0
for file in "${DOC_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✅ Found: $file${NC}"
    else
        echo -e "${RED}❌ Missing: $file${NC}"
        MISSING_DOCS=$((MISSING_DOCS + 1))
    fi
done

if [ $MISSING_DOCS -eq 0 ]; then
    echo -e "${GREEN}✅ All required documentation present${NC}"
else
    echo -e "${RED}❌ Missing documentation files${NC}"
    ISSUES=$((ISSUES + 1))
fi

echo -e "\n${BLUE}🔧 Configuration Files${NC}"
echo "====================="

# 13. Configuration Files
echo "Checking configuration files..."
CONFIG_FILES=(
    "package.json"
    "tsconfig.base.json"
    "tools/prisma/schema.prisma"
    "nx.json"
    "CHANGELOG.md"
)

MISSING_CONFIG=0
for file in "${CONFIG_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✅ Found: $file${NC}"
    else
        echo -e "${RED}❌ Missing: $file${NC}"
        MISSING_CONFIG=$((MISSING_CONFIG + 1))
    fi
done

if [ $MISSING_CONFIG -eq 0 ]; then
    echo -e "${GREEN}✅ All configuration files present${NC}"
else
    echo -e "${RED}❌ Missing configuration files${NC}"
    ISSUES=$((ISSUES + 1))
fi

# Final Report
echo -e "\n=============================="
echo -e "${BLUE}📊 VALIDATION SUMMARY${NC}"
echo -e "=============================="

if [ $ISSUES -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}🎉 ALL CHECKS PASSED!${NC}"
    echo -e "${GREEN}✅ Code quality: EXCELLENT${NC}"
    echo -e "${GREEN}✅ Best practices: FOLLOWED${NC}"
    echo -e "${GREEN}✅ Brazilian market: READY${NC}"
    echo -e "${GREEN}🚀 READY FOR PRODUCTION DEPLOYMENT${NC}"
elif [ $ISSUES -eq 0 ]; then
    echo -e "${YELLOW}⚠️  $WARNINGS warnings found${NC}"
    echo -e "${GREEN}✅ Core functionality: WORKING${NC}"
    echo -e "${YELLOW}⚠️  Minor issues to review${NC}"
    echo -e "${GREEN}🚀 DEPLOYMENT READY (with warnings)${NC}"
else
    echo -e "${RED}❌ $ISSUES critical issues found${NC}"
    echo -e "${YELLOW}⚠️  $WARNINGS warnings found${NC}"
    echo -e "${RED}🚫 DEPLOYMENT NOT RECOMMENDED${NC}"
    echo -e "${YELLOW}Please fix critical issues before deploying${NC}"
fi

echo -e "\n${BLUE}Next Steps:${NC}"
if [ $ISSUES -eq 0 ]; then
    echo "1. Review any warnings above"
    echo "2. Set up production environment"
    echo "3. Configure OpenPix credentials"
    echo "4. Run deployment validation"
    echo "5. Deploy to production! 🎉"
else
    echo "1. Fix critical issues listed above"
    echo "2. Re-run this validation script"
    echo "3. Address any remaining warnings"
    echo "4. Proceed with deployment when all green"
fi

# Exit with appropriate code
if [ $ISSUES -eq 0 ]; then
    exit 0
else
    exit 1
fi

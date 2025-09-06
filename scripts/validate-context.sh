#!/bin/bash

# Context Validation Script
# Ensures all AI agents are working with correct context

set -e

echo "🔍 Validating Project Context..."
echo "================================"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Track issues
ISSUES=0

# 1. Check if Single Source of Truth exists and is recent
echo -e "\n📋 Checking Single Source of Truth..."
if [ -f "AI_AGENT_SINGLE_SOURCE_OF_TRUTH.md" ]; then
    LAST_MODIFIED=$(date -r AI_AGENT_SINGLE_SOURCE_OF_TRUTH.md +%s)
    CURRENT_TIME=$(date +%s)
    DIFF=$((CURRENT_TIME - LAST_MODIFIED))

    if [ $DIFF -gt 3600 ]; then  # More than 1 hour
        echo -e "${YELLOW}⚠️  Single Source of Truth not updated in 1+ hours${NC}"
        ISSUES=$((ISSUES + 1))
    else
        echo -e "${GREEN}✅ Single Source of Truth recently updated${NC}"
    fi
else
    echo -e "${RED}❌ Single Source of Truth document missing${NC}"
    ISSUES=$((ISSUES + 1))
fi

# 2. Check for duplicate documentation
echo -e "\n📚 Checking for duplicate documentation..."
DUPLICATE_DOCS=$(find . -name "*.md" -not -path "./node_modules/*" | xargs grep -l "Single Source of Truth\|AI Agent" | grep -v "AI_AGENT_SINGLE_SOURCE_OF_TRUTH.md" || true)
if [ ! -z "$DUPLICATE_DOCS" ]; then
    echo -e "${YELLOW}⚠️  Found potential duplicate documentation:${NC}"
    echo "$DUPLICATE_DOCS"
    ISSUES=$((ISSUES + 1))
fi

# 3. Check for conflicting implementations
echo -e "\n🔧 Checking for conflicting implementations..."
CONFLICTS=$(find apps/ libs/ -name "*.ts" -o -name "*.tsx" | xargs grep -l "TODO.*FIXME\|HACK\|TEMP" || true)
if [ ! -z "$CONFLICTS" ]; then
    echo -e "${YELLOW}⚠️  Found files with TODO/FIXME/HACK comments:${NC}"
    echo "$CONFLICTS"
    ISSUES=$((ISSUES + 1))
fi

# 4. Check for orphaned files
echo -e "\n🗂️  Checking for orphaned files..."
ORPHANED=$(find . -name "*.ts" -o -name "*.tsx" | xargs grep -L "import\|export" | grep -v "node_modules" | head -5 || true)
if [ ! -z "$ORPHANED" ]; then
    echo -e "${YELLOW}⚠️  Found potentially orphaned files:${NC}"
    echo "$ORPHANED"
fi

# 5. Check git status
echo -e "\n📝 Checking git status..."
if ! git diff-index --quiet HEAD --; then
    echo -e "${YELLOW}⚠️  You have uncommitted changes${NC}"
    ISSUES=$((ISSUES + 1))
fi

# 6. Check for proper branch
BRANCH_NAME=$(git rev-parse --abbrev-ref HEAD)
if [ "$BRANCH_NAME" = "main" ]; then
    echo -e "${YELLOW}⚠️  Working on main branch - consider using feature branch${NC}"
    ISSUES=$((ISSUES + 1))
fi

# 7. Check for recent commits
RECENT_COMMITS=$(git log --oneline -5)
echo -e "\n📜 Recent commits:"
echo "$RECENT_COMMITS"

# Final report
echo -e "\n================================"
if [ $ISSUES -eq 0 ]; then
    echo -e "${GREEN}✅ Context validation passed!${NC}"
    echo -e "${GREEN}🎯 Ready to proceed with development${NC}"
else
    echo -e "${YELLOW}⚠️  Found $ISSUES context issues${NC}"
    echo -e "${YELLOW}Please review and fix before proceeding${NC}"
fi

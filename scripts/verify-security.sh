#!/bin/bash

###############################################################################
# Security Verification Script (No Git Required)
#
# Scans files for sensitive data before deployment
###############################################################################

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

ERRORS=0
WARNINGS=0

echo -e "${BLUE}🔍 Verifying repository security...${NC}\n"

###############################################################################
# Check 1: Search for Account SIDs
###############################################################################
echo -e "${BLUE}🔑 Check 1: Account SID detection${NC}"
if find . -type f \( -name "*.js" -o -name "*.json" -o -name "*.sh" \) \
    ! -path "*/node_modules/*" ! -path "*/.git/*" ! -path "*/.claude/*" \
    -exec grep -l "AC[a-f0-9]\{32\}" {} \; 2>/dev/null | grep -v "package-lock.json" | grep -q .; then
    echo -e "${RED}✗ FAIL: Found Account SIDs in code files!${NC}"
    find . -type f \( -name "*.js" -o -name "*.json" -o -name "*.sh" \) \
        ! -path "*/node_modules/*" ! -path "*/.git/*" ! -path "*/.claude/*" \
        -exec grep -l "AC[a-f0-9]\{32\}" {} \; 2>/dev/null | grep -v "package-lock.json"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✓ PASS: No Account SIDs in code${NC}"
fi
echo ""

###############################################################################
# Check 2: Search for Sync Service SIDs
###############################################################################
echo -e "${BLUE}🗄️  Check 2: Sync Service SID detection${NC}"
if find . -type f \( -name "*.js" -o -name "*.json" -o -name "*.sh" \) \
    ! -path "*/node_modules/*" ! -path "*/.git/*" ! -path "*/.claude/*" \
    -exec grep -l "IS[a-f0-9]\{32\}" {} \; 2>/dev/null | grep -v "package-lock.json" | grep -q .; then
    echo -e "${RED}✗ FAIL: Found Sync Service SIDs in code files!${NC}"
    find . -type f \( -name "*.js" -o -name "*.json" -o -name "*.sh" \) \
        ! -path "*/node_modules/*" ! -path "*/.git/*" ! -path "*/.claude/*" \
        -exec grep -l "IS[a-f0-9]\{32\}" {} \; 2>/dev/null | grep -v "package-lock.json"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✓ PASS: No Sync Service SIDs in code${NC}"
fi
echo ""

###############################################################################
# Check 3: Verify .env is not tracked
###############################################################################
echo -e "${BLUE}📝 Check 3: .env file location${NC}"
if [ -f .env ]; then
    echo -e "${GREEN}✓ .env file exists (good for local development)${NC}"
    echo -e "${YELLOW}⚠ Make sure .env is in .gitignore before committing${NC}"
else
    echo -e "${YELLOW}⚠ No .env file found${NC}"
    echo -e "  ${YELLOW}Create .env from .env.example for local development${NC}"
fi
echo ""

###############################################################################
# Check 4: Verify .gitignore
###############################################################################
echo -e "${BLUE}📋 Check 4: .gitignore validation${NC}"
if [ ! -f .gitignore ]; then
    echo -e "${RED}✗ FAIL: .gitignore not found${NC}"
    ERRORS=$((ERRORS + 1))
else
    MISSING=0
    for entry in ".env" ".claude/" "QUICK_FIX.md" ".twiliodeployinfo"; do
        if grep -q "^${entry}" .gitignore; then
            echo -e "  ${GREEN}✓${NC} ${entry}"
        else
            echo -e "  ${RED}✗${NC} ${entry} missing"
            MISSING=1
        fi
    done

    if [ $MISSING -eq 0 ]; then
        echo -e "${GREEN}✓ PASS: .gitignore properly configured${NC}"
    else
        echo -e "${RED}✗ FAIL: .gitignore incomplete${NC}"
        ERRORS=$((ERRORS + 1))
    fi
fi
echo ""

###############################################################################
# Check 5: Verify documentation exists
###############################################################################
echo -e "${BLUE}📚 Check 5: Required documentation${NC}"
MISSING_DOCS=0
for doc in "SECURITY.md" "CHANGELOG.md" "CONTRIBUTING.md" "LICENSE" "README.md"; do
    if [ -f "$doc" ]; then
        echo -e "  ${GREEN}✓${NC} $doc"
    else
        echo -e "  ${RED}✗${NC} $doc missing"
        MISSING_DOCS=1
    fi
done

if [ $MISSING_DOCS -eq 0 ]; then
    echo -e "${GREEN}✓ PASS: All documentation present${NC}"
else
    echo -e "${YELLOW}⚠ WARNING: Some documentation missing${NC}"
    WARNINGS=$((WARNINGS + 1))
fi
echo ""

###############################################################################
# Check 6: Search documentation for sensitive data patterns
###############################################################################
echo -e "${BLUE}🔍 Check 6: Documentation scrubbing${NC}"
SENSITIVE_IN_DOCS=0

# Check for real-looking Account SIDs (not placeholders)
# Exclude files that are in .gitignore (like QUICK_FIX.md)
if find . -type f -name "*.md" ! -path "*/node_modules/*" ! -path "*/.git/*" ! -path "*/.claude/*" ! -name "QUICK_FIX.md" \
    -exec grep -l "AC[0-9a-f]\{32\}" {} \; 2>/dev/null | \
    xargs -I {} sh -c 'grep "AC[0-9a-f]\{32\}" "{}" | grep -v "ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"' 2>/dev/null | grep -q .; then
    echo -e "${RED}✗ FAIL: Found real Account SIDs in documentation!${NC}"
    SENSITIVE_IN_DOCS=1
    ERRORS=$((ERRORS + 1))
fi

# Check for specific service URLs (exclude gitignored files)
if find . -type f -name "*.md" ! -path "*/node_modules/*" ! -path "*/.git/*" ! -path "*/.claude/*" ! -name "QUICK_FIX.md" \
    -exec grep -l "hosted-numbers-workflow-[0-9]\{4\}" {} \; 2>/dev/null | grep -q .; then
    echo -e "${YELLOW}⚠ WARNING: Found specific service URLs in documentation${NC}"
    find . -type f -name "*.md" ! -path "*/node_modules/*" ! -path "*/.git/*" ! -path "*/.claude/*" ! -name "QUICK_FIX.md" \
        -exec grep -l "hosted-numbers-workflow-[0-9]\{4\}" {} \; 2>/dev/null
    WARNINGS=$((WARNINGS + 1))
fi

if [ $SENSITIVE_IN_DOCS -eq 0 ]; then
    echo -e "${GREEN}✓ PASS: Documentation properly scrubbed${NC}"
fi
echo ""

###############################################################################
# Check 7: Verify sensitive files are not present
###############################################################################
echo -e "${BLUE}🔒 Check 7: Sensitive files check${NC}"
SENSITIVE_FILES=0

if [ -f "QUICK_FIX.md" ]; then
    echo -e "${YELLOW}⚠ WARNING: QUICK_FIX.md exists (should be in .gitignore)${NC}"
    WARNINGS=$((WARNINGS + 1))
    SENSITIVE_FILES=1
fi

if [ -d ".claude" ]; then
    echo -e "${YELLOW}⚠ WARNING: .claude/ directory exists (should be in .gitignore)${NC}"
    WARNINGS=$((WARNINGS + 1))
    SENSITIVE_FILES=1
fi

if [ $SENSITIVE_FILES -eq 0 ]; then
    echo -e "${GREEN}✓ PASS: No sensitive files found${NC}"
fi
echo ""

###############################################################################
# Summary
###############################################################################
echo -e "${BLUE}═══════════════════════════════════════════════════════${NC}"
echo -e "${BLUE}                    SUMMARY                            ${NC}"
echo -e "${BLUE}═══════════════════════════════════════════════════════${NC}"

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}✅ All checks passed! Repository is secure.${NC}"
    echo -e "${GREEN}Safe to push to GitHub.${NC}"
    exit 0
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}⚠ ${WARNINGS} warning(s) found.${NC}"
    echo -e "${YELLOW}Review warnings above, but safe to proceed.${NC}"
    exit 0
else
    echo -e "${RED}❌ ${ERRORS} error(s) and ${WARNINGS} warning(s) found!${NC}"
    echo -e "${RED}DO NOT PUSH TO GITHUB until all errors are resolved!${NC}"
    echo ""
    echo -e "${YELLOW}To fix:${NC}"
    echo -e "  1. Review error messages above"
    echo -e "  2. Remove or replace sensitive data with placeholders"
    echo -e "  3. Ensure .gitignore is properly configured"
    echo -e "  4. Run this script again"
    echo ""
    exit 1
fi

#!/bin/bash

###############################################################################
# Pre-Commit Security Check
#
# Run this before committing to verify no sensitive data is included
###############################################################################

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

ERRORS=0
WARNINGS=0

echo -e "${BLUE}🔍 Running pre-commit security checks...${NC}\n"

###############################################################################
# Check 1: Verify .gitignore exists
###############################################################################
echo -e "${BLUE}📋 Check 1: .gitignore validation${NC}"
if [ ! -f .gitignore ]; then
    echo -e "${RED}✗ FAIL: .gitignore file not found${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✓ PASS: .gitignore exists${NC}"

    # Check for required entries
    REQUIRED_ENTRIES=(".env" ".claude/" "QUICK_FIX.md" ".twiliodeployinfo")
    for entry in "${REQUIRED_ENTRIES[@]}"; do
        if grep -q "^${entry}" .gitignore; then
            echo -e "  ${GREEN}✓${NC} ${entry} is ignored"
        else
            echo -e "  ${RED}✗${NC} ${entry} is NOT ignored"
            ERRORS=$((ERRORS + 1))
        fi
    done
fi
echo ""

###############################################################################
# Check 2: Search for Account SIDs
###############################################################################
echo -e "${BLUE}🔑 Check 2: Account SID detection${NC}"
ACCOUNT_SIDS=$(git diff --cached --name-only | xargs -I {} sh -c 'test -f {} && grep -h "AC[a-f0-9]\{32\}" {} || true' 2>/dev/null)
if [ -n "$ACCOUNT_SIDS" ]; then
    echo -e "${RED}✗ FAIL: Found potential Account SIDs in staged files:${NC}"
    echo "$ACCOUNT_SIDS"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✓ PASS: No Account SIDs detected${NC}"
fi
echo ""

###############################################################################
# Check 3: Search for Auth Tokens (32-char hex strings)
###############################################################################
echo -e "${BLUE}🔐 Check 3: Auth Token detection${NC}"
AUTH_TOKENS=$(git diff --cached --name-only | xargs -I {} sh -c 'test -f {} && grep -h "[a-f0-9]\{32\}" {} | grep -v "ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" | grep -v "ISxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" | grep -v "ZSxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" || true' 2>/dev/null)
if [ -n "$AUTH_TOKENS" ]; then
    echo -e "${YELLOW}⚠ WARNING: Found potential 32-character hex strings:${NC}"
    echo "$AUTH_TOKENS"
    echo -e "${YELLOW}  Review these manually to ensure they are not credentials${NC}"
    WARNINGS=$((WARNINGS + 1))
else
    echo -e "${GREEN}✓ PASS: No suspicious hex strings detected${NC}"
fi
echo ""

###############################################################################
# Check 4: Check for .env files
###############################################################################
echo -e "${BLUE}📝 Check 4: .env file detection${NC}"
ENV_FILES=$(git diff --cached --name-only | grep -E "\.env" || true)
if [ -n "$ENV_FILES" ]; then
    echo -e "${RED}✗ FAIL: Found .env files in staged changes:${NC}"
    echo "$ENV_FILES"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✓ PASS: No .env files staged${NC}"
fi
echo ""

###############################################################################
# Check 5: Check for Claude files
###############################################################################
echo -e "${BLUE}🤖 Check 5: Claude Code files detection${NC}"
CLAUDE_FILES=$(git diff --cached --name-only | grep -E "\.claude/" || true)
if [ -n "$CLAUDE_FILES" ]; then
    echo -e "${RED}✗ FAIL: Found .claude/ files in staged changes:${NC}"
    echo "$CLAUDE_FILES"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✓ PASS: No Claude files staged${NC}"
fi
echo ""

###############################################################################
# Check 6: Check for QUICK_FIX.md
###############################################################################
echo -e "${BLUE}🔧 Check 6: Sensitive documentation files${NC}"
SENSITIVE_DOCS=$(git diff --cached --name-only | grep -E "QUICK_FIX\.md" || true)
if [ -n "$SENSITIVE_DOCS" ]; then
    echo -e "${RED}✗ FAIL: Found sensitive documentation files:${NC}"
    echo "$SENSITIVE_DOCS"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✓ PASS: No sensitive docs staged${NC}"
fi
echo ""

###############################################################################
# Check 7: Search for specific service URLs
###############################################################################
echo -e "${BLUE}🌐 Check 7: Service URL detection${NC}"
SERVICE_URLS=$(git diff --cached --name-only | xargs -I {} sh -c 'test -f {} && grep -h "hosted-numbers-workflow-[0-9]\{4\}" {} || true' 2>/dev/null)
if [ -n "$SERVICE_URLS" ]; then
    echo -e "${YELLOW}⚠ WARNING: Found specific service URLs:${NC}"
    echo "$SERVICE_URLS"
    echo -e "${YELLOW}  Consider using generic placeholders like 'your-service-name.twil.io'${NC}"
    WARNINGS=$((WARNINGS + 1))
else
    echo -e "${GREEN}✓ PASS: No specific service URLs found${NC}"
fi
echo ""

###############################################################################
# Check 8: Verify SECURITY.md exists
###############################################################################
echo -e "${BLUE}📚 Check 8: Documentation completeness${NC}"
if [ ! -f SECURITY.md ]; then
    echo -e "${YELLOW}⚠ WARNING: SECURITY.md not found${NC}"
    WARNINGS=$((WARNINGS + 1))
else
    echo -e "${GREEN}✓ PASS: SECURITY.md exists${NC}"
fi

if [ ! -f CHANGELOG.md ]; then
    echo -e "${YELLOW}⚠ WARNING: CHANGELOG.md not found${NC}"
    WARNINGS=$((WARNINGS + 1))
else
    echo -e "${GREEN}✓ PASS: CHANGELOG.md exists${NC}"
fi
echo ""

###############################################################################
# Summary
###############################################################################
echo -e "${BLUE}═══════════════════════════════════════════════════════${NC}"
echo -e "${BLUE}                    SUMMARY                            ${NC}"
echo -e "${BLUE}═══════════════════════════════════════════════════════${NC}"

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}✓ All checks passed! Safe to commit.${NC}"
    exit 0
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}⚠ ${WARNINGS} warning(s) found. Review carefully before committing.${NC}"
    echo -e "${YELLOW}You can proceed, but double-check the warnings above.${NC}"
    exit 0
else
    echo -e "${RED}✗ ${ERRORS} error(s) and ${WARNINGS} warning(s) found.${NC}"
    echo -e "${RED}DO NOT COMMIT until all errors are resolved!${NC}"
    echo ""
    echo -e "${YELLOW}To fix:${NC}"
    echo -e "  1. Remove or modify files containing sensitive data"
    echo -e "  2. Ensure all sensitive files are in .gitignore"
    echo -e "  3. Use placeholders (ACxxx..., ISxxx...) in documentation"
    echo -e "  4. Run this script again: ./scripts/pre-commit-check.sh"
    echo ""
    exit 1
fi

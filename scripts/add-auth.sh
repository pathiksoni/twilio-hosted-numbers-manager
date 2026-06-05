#!/bin/bash

# Add authentication to all protected endpoints
# Excludes: webhook-status-callback.js, health-check.js

PROTECTED_FUNCTIONS=(
  "create-order.js"
  "list-orders.js"
  "order-status.js"
  "workflow-status.js"
  "get-global-config.js"
  "update-global-config.js"
  "update-order-config.js"
  "retry-workflow.js"
  "cancel-tracking.js"
  "get-metrics.js"
)

for func in "${PROTECTED_FUNCTIONS[@]}"; do
  file="functions/$func"

  if [ ! -f "$file" ]; then
    echo "⚠️  Skipping $func (not found)"
    continue
  fi

  # Check if auth is already added
  if grep -q "authHelper" "$file"; then
    echo "✓ $func already has auth"
    continue
  fi

  echo "Adding auth to $func..."

  # Create temp file with auth additions
  awk '
    /^const utils = require/ {
      print
      print "const authHelper = require(Runtime.getAssets()['\''/auth-helper.js'\''].path);"
      next
    }
    /^exports\.handler = async function\(context, event, callback\) \{/ {
      print
      print "  // Check authentication"
      print "  const authError = authHelper.requireAuth(context, event);"
      print "  if (authError) {"
      print "    return callback(null, authError);"
      print "  }"
      print ""
      next
    }
    { print }
  ' "$file" > "$file.tmp"

  mv "$file.tmp" "$file"
  echo "✓ Added auth to $func"
done

echo ""
echo "✅ Authentication added to all protected endpoints!"

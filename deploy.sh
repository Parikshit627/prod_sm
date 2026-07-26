#!/bin/bash

# ======================================
# Deploy / Revert Insurance App via GitHub Actions
# ======================================

WORKFLOW_NAME="Deploy Insurance App"
BRANCH="main"   # Change if you deploy from another branch

echo "======================================"
echo " 🚀 Insurance App Deployment Script"
echo "======================================"
echo "Choose action:"
echo "1) Deploy"
echo "2) Revert"
echo "======================================"
read -p "Enter choice [1-2]: " action_choice

case $action_choice in
  1) ACTION="deploy" ;;
  2) ACTION="revert" ;;
  *) echo "❌ Invalid action choice" ; exit 1 ;;
esac

echo "======================================"
echo "Choose service:"
echo "1) UI"
echo "2) Auth"
echo "3) Survey"
echo "4) Backend"
echo "5) Filesystem"
echo "6) All"
echo "======================================"
read -p "Enter choice [1-5]: " service_choice

case $service_choice in
  1) SERVICE="ui" ;;
  2) SERVICE="auth" ;;
  3) SERVICE="survey" ;;
  4) SERVICE="backend" ;;
  5) SERVICE="filesystem" ;;
  6) SERVICE="all" ;;
  *) echo "❌ Invalid service choice" ; exit 1 ;;
esac

echo "👉 Triggering workflow: $WORKFLOW_NAME with service=$SERVICE and action=$ACTION"

# Trigger workflow with both inputs
gh workflow run "$WORKFLOW_NAME" \
  -f service="$SERVICE" \
  -f action="$ACTION" \
  -r "$BRANCH"

# Give GitHub a moment to register the run
sleep 5

# Fetch latest run ID for this workflow on the given branch
RUN_ID=$(gh run list \
  --workflow "$WORKFLOW_NAME" \
  --branch "$BRANCH" \
  --limit 1 \
  --json databaseId \
  --jq '.[0].databaseId')

if [ -z "$RUN_ID" ]; then
  echo "❌ Failed to fetch workflow run ID"
  exit 1
fi

echo "✅ Workflow started. Run ID: $RUN_ID"
echo "📡 Waiting for workflow logs..."

# Stream logs until workflow finishes
gh run watch "$RUN_ID" --exit-status --interval 15
gh run view "$RUN_ID" --log

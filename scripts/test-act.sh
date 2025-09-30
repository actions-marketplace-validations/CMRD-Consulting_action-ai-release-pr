#!/bin/bash

# Test script using act to run the GitHub Action locally
# This provides a more realistic test environment

set -e

echo "🚀 Testing Release PR Creator with act..."

# Check if act is installed
if ! command -v act &> /dev/null; then
    echo "❌ act is not installed. Please install it first:"
    echo "   brew install act"
    echo "   or visit: https://github.com/nektos/act"
    echo ""
    echo "📝 Note: act requires Docker to be running"
    exit 1
fi

# Check if Docker is running
if ! docker info &> /dev/null; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Check if we have the required environment variables
if [ -z "$GEMINI_API_KEY" ]; then
    echo "❌ GEMINI_API_KEY is not set. Please run:"
    echo "   source scripts/set-env.sh"
    exit 1
fi

if [ -z "$GITHUB_TOKEN" ]; then
    echo "❌ GITHUB_TOKEN is not set. Please run:"
    echo "   source scripts/set-env.sh"
    exit 1
fi

# Get repository URL from command line or use default
REPO_URL=${1:-"https://github.com/Carrier-1/platform"}
PRODUCTION_BRANCH=${2:-"production"}
DEVELOP_BRANCH=${3:-"master"}

# Extract owner and repo from URL
if [[ $REPO_URL =~ github\.com/([^/]+)/([^/]+) ]]; then
    OWNER=${BASH_REMATCH[1]}
    REPO=${BASH_REMATCH[2]}
else
    echo "❌ Invalid repository URL format. Expected: https://github.com/owner/repo"
    exit 1
fi

echo "📋 Repository: $OWNER/$REPO"
echo "📋 Production branch: $PRODUCTION_BRANCH"
echo "📋 Develop branch: $DEVELOP_BRANCH"

# Build the action first
echo "📦 Building the action..."
npm run build

# Verify the build was successful
if [ ! -f "dist/index.js" ]; then
    echo "❌ Build failed - dist/index.js not found"
    exit 1
fi

# Create a temporary workflow directory for testing
WORKFLOW_DIR=$(mktemp -d)
mkdir -p "$WORKFLOW_DIR/.github/workflows"

cat > "$WORKFLOW_DIR/.github/workflows/test-release-pr.yml" << EOF
name: Test Release PR Creator
on:
  workflow_dispatch:
    inputs:
      production_branch:
        description: 'Production branch'
        required: true
        default: '$PRODUCTION_BRANCH'
      develop_branch:
        description: 'Develop branch'
        required: true
        default: '$DEVELOP_BRANCH'

jobs:
  test-release-pr:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
        with:
          token: \${{ secrets.GITHUB_TOKEN }}
          fetch-depth: 0
      
      - name: Create Release PR
        uses: ./
        with:
          labels: "release,test"
          production_branch: \${{ inputs.production_branch }}
          develop_branch: \${{ inputs.develop_branch }}
          gemini_api_key: \${{ secrets.GEMINI_API_KEY }}
          github_token: \${{ secrets.GITHUB_TOKEN }}
EOF

echo "🧪 Running act test..."

# Run act with the workflow
echo "🔍 Running act with workflow directory: $WORKFLOW_DIR"
echo "🔍 Current directory contents:"
ls -la

act workflow_dispatch \
  --secret GEMINI_API_KEY="$GEMINI_API_KEY" \
  --secret GITHUB_TOKEN="$GITHUB_TOKEN" \
  --input production_branch="$PRODUCTION_BRANCH" \
  --input develop_branch="$DEVELOP_BRANCH" \
  --workflows "$WORKFLOW_DIR/.github/workflows" \
  --platform ubuntu-latest=catthehacker/ubuntu:act-latest \
  --artifact-server-path /tmp/artifacts \
  --env GITHUB_REPOSITORY="$OWNER/$REPO" \
  --env GITHUB_ACTOR="$OWNER" \
  --env GITHUB_REF="refs/heads/$DEVELOP_BRANCH" \
  --bind \
  --verbose

# Clean up
rm -rf "$WORKFLOW_DIR"

echo "✅ Act test completed!"
echo ""
echo "📝 Note: This test runs the action in a local Docker container"
echo "   which closely mimics the GitHub Actions environment."

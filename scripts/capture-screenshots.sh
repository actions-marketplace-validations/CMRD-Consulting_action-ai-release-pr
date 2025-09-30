#!/bin/bash
set -euo pipefail

# Script to help capture screenshots for documentation
# This script runs the action and provides instructions for capturing screenshots

echo "📸 Screenshot Capture Helper"
echo "============================="
echo ""

# Check if we have the required environment variables
if [[ -z "$GEMINI_API_KEY" || -z "$GITHUB_TOKEN" ]]; then
    echo "❌ Missing required environment variables"
    echo "Please set GEMINI_API_KEY and GITHUB_TOKEN"
    echo "Run: source scripts/set-env.sh"
    exit 1
fi

# Get repository URL from user
echo "🔧 Configuration"
echo "Please provide the repository URL for testing:"
read -p "Repository URL (e.g., https://github.com/owner/repo): " REPO_URL

if [[ -z "$REPO_URL" ]]; then
    echo "❌ Repository URL is required"
    exit 1
fi

# Extract owner and repo from URL
if [[ $REPO_URL =~ github\.com/([^/]+)/([^/]+) ]]; then
    REPO_OWNER="${BASH_REMATCH[1]}"
    REPO_NAME="${BASH_REMATCH[2]%.git}"
else
    echo "❌ Invalid GitHub repository URL"
    exit 1
fi

echo ""
echo "📋 Repository: $REPO_OWNER/$REPO_NAME"
echo ""

# Get branch information
read -p "Production branch (default: main): " PROD_BRANCH
PROD_BRANCH=${PROD_BRANCH:-main}

read -p "Develop branch (default: develop): " DEV_BRANCH
DEV_BRANCH=${DEV_BRANCH:-develop}

echo ""
echo "🚀 Running the action to create a test PR..."
echo ""

# Run the action
./scripts/test-simple-real.sh "$REPO_URL" "$PROD_BRANCH" "$DEV_BRANCH"

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Action completed successfully!"
    echo ""
    echo "📸 Screenshot Capture Instructions"
    echo "=================================="
    echo ""
    echo "1. PR Description Screenshot:"
    echo "   - Navigate to the created PR on GitHub"
    echo "   - Take a full-page screenshot of the PR description"
    echo "   - Save as: docs/screenshots/pr-description.png"
    echo ""
    echo "2. Draft Release Comment Screenshot:"
    echo "   - Go to the PR's 'Conversation' tab"
    echo "   - Scroll to find the automatic comment with release link"
    echo "   - Take a screenshot of the comment"
    echo "   - Save as: docs/screenshots/draft-release-comment.png"
    echo ""
    echo "📝 Screenshot Guidelines:"
    echo "   - Use high resolution (1920px+ width)"
    echo "   - Use PNG format"
    echo "   - Use GitHub's default light theme"
    echo "   - Ensure no sensitive information is visible"
    echo ""
    echo "🔗 Useful Links:"
    echo "   - PR: Check the output above for the PR URL"
    echo "   - Draft Release: Check the PR comments for the release link"
else
    echo "❌ Action failed. Please check the error messages above."
    exit 1
fi

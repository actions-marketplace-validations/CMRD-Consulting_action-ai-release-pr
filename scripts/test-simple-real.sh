#!/bin/bash

# Simple test script for real repository testing

REPO_URL=${1:-""}
PRODUCTION_BRANCH=${2:-"main"}
DEVELOP_BRANCH=${3:-"develop"}

if [ -z "$REPO_URL" ]; then
    echo "❌ Please provide a repository URL"
    echo "Usage: $0 <repo-url> [production-branch] [develop-branch]"
    echo "Example: $0 https://github.com/octocat/Hello-World.git main develop"
    exit 1
fi

# Extract owner and repo name from URL
if [[ $REPO_URL =~ github\.com/([^/]+)/([^/]+) ]]; then
    REPO_OWNER="${BASH_REMATCH[1]}"
    REPO_NAME="${BASH_REMATCH[2]%.git}"
else
    echo "❌ Invalid GitHub repository URL"
    exit 1
fi

echo "🚀 Testing Release PR Creator against real repository..."
echo "📋 Repository: $REPO_OWNER/$REPO_NAME"
echo "📋 Production branch: $PRODUCTION_BRANCH"
echo "📋 Develop branch: $DEVELOP_BRANCH"

# Build the action first
echo "📦 Building the action..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed"
    exit 1
fi

# Check for required environment variables
if [[ -z "$GEMINI_API_KEY" || "$GEMINI_API_KEY" == "your-gemini-api-key" ]]; then
    echo "❌ GEMINI_API_KEY not set or using placeholder value"
    echo ""
    echo "🔧 To fix this:"
    echo "1. Get a Gemini API key from: https://ai.google.dev/"
    echo "2. Create a .env file with your API key:"
    echo "   echo 'GEMINI_API_KEY=your-actual-key' > .env"
    echo "   echo 'GITHUB_TOKEN=your-github-token' >> .env"
    echo "4. Then run this script again"
    exit 1
fi

if [[ -z "$GITHUB_TOKEN" || "$GITHUB_TOKEN" == "your-github-token" ]]; then
    echo "❌ GITHUB_TOKEN not set or using placeholder value"
    echo ""
    echo "🔧 To fix this:"
    echo "1. Get a GitHub token from: https://github.com/settings/tokens"
    echo "   Required permissions: repo, workflow"
    echo "2. Create a .env file with your token:"
    echo "   echo 'GITHUB_TOKEN=your-actual-token' > .env"
    echo "   echo 'GEMINI_API_KEY=your-gemini-key' >> .env"
    echo "4. Then run this script again"
    exit 1
fi

# Set up environment variables
export GITHUB_REPOSITORY="$REPO_OWNER/$REPO_NAME"
export GITHUB_ACTOR="$REPO_OWNER"
export GITHUB_EVENT_NAME="workflow_dispatch"
export GITHUB_REF="refs/heads/$DEVELOP_BRANCH"
export PRODUCTION_BRANCH="$PRODUCTION_BRANCH"
export DEVELOP_BRANCH="$DEVELOP_BRANCH"

echo "🌍 Environment set:"
echo "   GITHUB_REPOSITORY=$GITHUB_REPOSITORY"
echo "   GITHUB_ACTOR=$GITHUB_ACTOR"
echo "   GITHUB_REF=$GITHUB_REF"

# Create a simple test script
cat > test-simple.js << 'EOF'
// Simple test runner
const { run } = require('./src/index');

// Mock @actions/core
const core = require('@actions/core');
core.getInput = (input) => {
  const inputs = {
    'labels': 'release,test',
    'production_branch': process.env.PRODUCTION_BRANCH || 'main',
    'develop_branch': process.env.DEVELOP_BRANCH || 'develop',
    'gemini_api_key': process.env.GEMINI_API_KEY,
    'gemini_api_url': 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
    'github_token': process.env.GITHUB_TOKEN
  };
  return inputs[input];
};

// Mock @actions/github
const github = require('@actions/github');
github.context.repo = {
  owner: process.env.GITHUB_ACTOR,
  repo: process.env.GITHUB_REPOSITORY?.split('/')[1]
};

async function testAction() {
  console.log('🧪 Testing Release PR Creator...');
  console.log(`📋 Repository: ${process.env.GITHUB_REPOSITORY}`);
  console.log(`📋 Production: ${process.env.PRODUCTION_BRANCH}`);
  console.log(`📋 Develop: ${process.env.DEVELOP_BRANCH}`);
  
  try {
    await run();
    console.log('✅ Action completed successfully');
  } catch (error) {
    console.log('❌ Action failed:', error.message);
  }
}

testAction();
EOF

# Environment variables are already set above

echo "🧪 Running simple test..."

# Run the test
node test-simple.js

# Clean up
rm -f test-simple.js

echo "✅ Simple test completed!"

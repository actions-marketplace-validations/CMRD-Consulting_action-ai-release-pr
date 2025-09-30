#!/bin/bash

# Build script for Release PR Creator GitHub Action

echo "Building Release PR Creator..."

# Install dependencies
echo "Installing dependencies..."
npm install

# Build the action
echo "Building the action..."
npm run build

echo "Build complete! The action is ready in the dist/ directory."
echo ""
echo "To use this action:"
echo "1. Commit and push your changes"
echo "2. Create a release tag (e.g., v1.0.0)"
echo "3. Use the action in your workflows with: uses: your-username/release-pr-creator@v1.0.0"

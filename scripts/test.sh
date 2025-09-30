#!/bin/bash

# Test script for Release PR Creator GitHub Action

echo "Running tests for Release PR Creator..."

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Run tests
echo "Running Jest tests..."
npm test

# Run tests with coverage
echo "Running tests with coverage..."
npm test -- --coverage

echo "Test run complete!"
echo ""
echo "Coverage report available in coverage/ directory"

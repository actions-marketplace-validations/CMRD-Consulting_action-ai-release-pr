# Scripts Directory

This directory contains essential scripts for testing and building the Release PR Creator action.

## Available Scripts

### 🧪 Testing Scripts

- **`test-simple-real.sh`** - Main test script for testing against real repositories
  ```bash
  ./scripts/test-simple-real.sh https://github.com/owner/repo production develop
  ```

- **`test-act.sh`** - Test using act (GitHub Actions locally)
  ```bash
  ./scripts/test-act.sh https://github.com/owner/repo production develop
  ```

- **`test-gemini.js`** - Test Gemini API integration
  ```bash
  node scripts/test-gemini.js
  ```

- **`test.sh`** - Run unit tests
  ```bash
  ./scripts/test.sh
  ```

### 🔧 Setup Scripts

- **`set-env.sh`** - Set up environment variables for testing
  ```bash
  source scripts/set-env.sh
  ```

### 🏗️ Build Scripts

- **`build.sh`** - Build the action
  ```bash
  ./scripts/build.sh
  ```

## Quick Start

1. **Set up environment:**
   ```bash
   source scripts/set-env.sh
   ```

2. **Test Gemini API:**
   ```bash
   node scripts/test-gemini.js
   ```

3. **Test with real repository:**
   ```bash
   ./scripts/test-simple-real.sh https://github.com/owner/repo main develop
   ```

4. **Test with act (GitHub Actions locally):**
   ```bash
   ./scripts/test-act.sh https://github.com/owner/repo main develop
   ```

5. **Run unit tests:**
   ```bash
   ./scripts/test.sh
   ```

6. **Build the action:**
   ```bash
   ./scripts/build.sh
   ```

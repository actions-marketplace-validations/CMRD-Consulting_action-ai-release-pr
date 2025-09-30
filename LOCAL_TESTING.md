# Local Testing Guide

This guide shows you how to test the Release PR Creator action locally against other repositories.

## 🧪 Testing Methods

### 1. **Using `act` (Recommended)**

`act` runs GitHub Actions locally using Docker.

#### Setup
```bash
# Install act (if not already installed)
brew install act

# Build the action
npm run build

# Run local test with default values
./scripts/test-simple-real.sh

# Run with specific repository context
./scripts/test-simple-real.sh octocat Hello-World main develop

# Run with enhanced context options
./scripts/test-simple-real.sh -o octocat -r Hello-World -p main -d develop -l "release,test"

# Use environment variables
GITHUB_REPOSITORY=octocat/Hello-World ./scripts/test-simple-real.sh
```

#### Manual act usage
```bash
# Create secrets file
echo "GEMINI_API_KEY=your-gemini-key-here" > .secrets
echo "GITHUB_TOKEN=your-token-here" >> .secrets

# Run the action
act workflow_dispatch \
  --secret-file .secrets \
  --input production_branch=main \
  --input develop_branch=develop \
  --workflows .github/workflows/test-local.yml
```

### 2. **Testing Against Another Repository**

#### Quick Setup
```bash
# Test against any public repository
./scripts/test-simple-real.sh https://github.com/octocat/Hello-World.git main develop
```

#### Manual Setup
1. **Clone target repository:**
   ```bash
   git clone https://github.com/username/repo.git test-repo
   cd test-repo
   ```

2. **Copy action files:**
   ```bash
   mkdir -p .github/actions/release-pr-creator
   cp -r /path/to/your/action/* .github/actions/release-pr-creator/
   ```

3. **Create test workflow:**
   ```yaml
   name: Test Release PR
   on: workflow_dispatch
   jobs:
     test:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: ./.github/actions/release-pr-creator
           with:
             production_branch: main
             develop_branch: develop
             gemini_api_key: ${{ secrets.GEMINI_API_KEY }}
             github_token: ${{ secrets.GITHUB_TOKEN }}
   ```

4. **Push and test:**
   ```bash
   git add .
   git commit -m "Add test workflow"
   git push origin main
   ```

### 3. **Direct Node.js Testing**

```bash
# Simple test (no Docker required)
./scripts/test-simple-real.sh octocat Hello-World main develop

# Test against real repository
./scripts/test-simple-real.sh https://github.com/octocat/Hello-World.git main develop

# Set environment variables
export GEMINI_API_KEY="your-gemini-key"
export GITHUB_TOKEN="your-github-token"

# Run direct test
node scripts/test-gemini.js
```

## 🔧 **Required Setup**

### GitHub Token
1. Go to GitHub Settings → Developer settings → Personal access tokens
2. Create a token with these permissions:
   - `repo` (full repository access)
   - `workflow` (update GitHub Action workflows)
3. Set as environment variable: `export GITHUB_TOKEN="your-token"`

### Gemini API Key
1. Go to [Google AI Studio](https://ai.google.dev/)
2. Create a new API key
3. Set as environment variable: `export GEMINI_API_KEY="your-gemini-key"`

## 🧪 **Test Scenarios**

### 1. **Basic Functionality**
- Test with commits between branches
- Verify PR creation
- Check label application
- Validate release notes generation

### 2. **Edge Cases**
- No commits between branches
- No associated PRs
- Gemini API failure (fallback)
- Invalid branch names

### 3. **Error Handling**
- Missing API keys
- Invalid repository
- Network failures
- Permission issues

## 📋 **Testing Checklist**

- [ ] Action builds successfully
- [ ] Tests pass (`npm test`)
- [ ] Works with real repository
- [ ] Handles errors gracefully
- [ ] Generates proper release notes
- [ ] Creates PR with correct labels
- [ ] Creates git tag
- [ ] Sets all required outputs

## 🚀 **Quick Test Commands**

```bash
# Run all tests
npm test

# Test with coverage
npm run test:coverage

# Build and test locally
npm run build && ./scripts/test-simple-real.sh

# Test against specific repo
./scripts/test-simple-real.sh https://github.com/username/repo.git

# Direct testing
node scripts/test-gemini.js
```

## 🔍 **Debugging**

### Enable Debug Logging
```bash
export ACTIONS_STEP_DEBUG=true
export ACTIONS_RUNNER_DEBUG=true
```

### Check Logs
```bash
# View act logs
act -l

# View GitHub Action logs in repository
# Go to Actions tab → Select workflow → View logs
```

## ⚠️ **Important Notes**

1. **Rate Limits**: Be mindful of API rate limits when testing
2. **Costs**: Gemini API calls are free within limits - use test keys when possible
3. **Permissions**: Ensure your GitHub token has necessary permissions
4. **Cleanup**: Remove test PRs and branches after testing
5. **Secrets**: Never commit API keys or tokens to version control

## 🆘 **Troubleshooting**

### Common Issues

**"Action not found"**
- Ensure action is built (`npm run build`)
- Check file paths in workflow

**"Permission denied"**
- Verify GitHub token permissions
- Check repository access

**"API key invalid"**
- Verify Gemini API key is correct
- Check API key has sufficient credits

**"No commits found"**
- Ensure branches exist in target repository
- Check branch names are correct

### Getting Help

1. Check the [Issues](https://github.com/your-username/release-pr-creator/issues) page
2. Review test logs for specific error messages
3. Verify all required inputs are provided
4. Test with a simple repository first

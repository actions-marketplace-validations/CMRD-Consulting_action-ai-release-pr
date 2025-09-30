# Test Documentation

This directory contains comprehensive tests for the Release PR Creator GitHub Action.

## Test Structure

```
src/__tests__/
├── setup.js                    # Test setup and global mocks
├── utils/
│   └── mockData.js            # Mock data for tests
├── getCommitsBetweenBranches.test.js
├── getAssociatedPRs.test.js
├── generateReleaseNotes.test.js
├── createReleaseBranch.test.js
├── integration.test.js
└── index.test.js
```

## Test Categories

### Unit Tests

1. **getCommitsBetweenBranches.test.js**
   - Tests commit collection between branches
   - Handles API errors gracefully
   - Returns empty array when no commits found

2. **getAssociatedPRs.test.js**
   - Tests PR association from commit messages
   - Handles different PR reference patterns (#123, gh-124, etc.)
   - Deduplicates PRs when referenced multiple times
   - Handles PR fetch failures gracefully

3. **generateReleaseNotes.test.js**
   - Tests AI-powered release notes generation
   - Tests fallback release notes when AI fails
   - Handles empty commits and PRs
   - Tests prompt construction with commit/PR data

4. **createReleaseBranch.test.js**
   - Tests branch creation from source branch
   - Handles API errors for both getRef and createRef
   - Works with different branch names

### Integration Tests

5. **integration.test.js**
   - Tests the complete workflow end-to-end
   - Mocks all external dependencies
   - Verifies all GitHub API calls are made correctly
   - Tests error handling and fallback scenarios
   - Verifies output values are set correctly

6. **index.test.js**
   - Tests module exports
   - Ensures all functions are properly exported

## Mock Data

The `mockData.js` file provides:
- Sample commits with different message formats
- Sample PRs with various metadata
- Mock Gemini API responses
- Mock GitHub context and inputs

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests with coverage
```bash
npm run test:coverage
```

### Run tests in watch mode
```bash
npm run test:watch
```

### Run specific test file
```bash
npm test -- getCommitsBetweenBranches.test.js
```

## Test Coverage

The tests aim for comprehensive coverage of:
- ✅ Happy path scenarios
- ✅ Error handling and edge cases
- ✅ API failures and fallbacks
- ✅ Input validation
- ✅ Output verification
- ✅ Integration workflows

## Mocking Strategy

### External Dependencies
- `@actions/core`: Mocked for input/output operations
- `@actions/github`: Mocked for GitHub API operations
- `axios`: Mocked for Gemini API calls

### GitHub API Mocks
- Repository operations (compareCommits, getRef, createRef)
- Pull request operations (create, get)
- Issue operations (addLabels)

### Gemini API Mocks
- Successful AI responses with generated content
- Failed AI responses for fallback testing

## Test Utilities

### Global Test Helpers
- `createMockCommit()`: Creates mock commit objects
- `createMockPR()`: Creates mock PR objects
- `createMockComparison()`: Creates mock comparison responses
- `createMockRef()`: Creates mock git reference responses

## Best Practices

1. **Isolation**: Each test is isolated with fresh mocks
2. **Clarity**: Test names clearly describe what is being tested
3. **Coverage**: Both success and failure scenarios are tested
4. **Maintainability**: Tests are organized by functionality
5. **Documentation**: Complex test scenarios are well-documented

## Adding New Tests

When adding new functionality:

1. Create unit tests for individual functions
2. Add integration tests for new workflows
3. Update mock data if needed
4. Ensure error scenarios are covered
5. Update this documentation

## Debugging Tests

### Common Issues
- Mock not being called: Check mock setup in beforeEach
- Async operations: Ensure proper await/async usage
- API responses: Verify mock response structure matches real API

### Debug Commands
```bash
# Run with verbose output
npm test -- --verbose

# Run specific test with debug info
npm test -- --testNamePattern="should create PR" --verbose
```

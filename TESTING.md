# Testing Documentation

## Overview

This GitHub Action has comprehensive test coverage with 32 tests across 6 test suites, achieving 98.86% code coverage.

## Test Structure

```
src/__tests__/
├── setup.js                    # Test setup and global mocks
├── env-setup.js                # Environment configuration
├── utils/
│   └── mockData.js            # Mock data for tests
├── getCommitsBetweenBranches.test.js
├── getAssociatedPRs.test.js
├── generateReleaseNotes.test.js
├── createReleaseBranch.test.js
├── integration.test.js
├── index.test.js
└── README.md                   # Detailed test documentation
```

## Test Coverage

- **Statements**: 98.86%
- **Branches**: 83.33%
- **Functions**: 100%
- **Lines**: 98.83%

## Test Categories

### 1. Unit Tests (5 test files)

#### getCommitsBetweenBranches.test.js
- Tests commit collection between branches
- Handles API errors gracefully
- Returns empty array when no commits found
- Handles undefined commits in response

#### getAssociatedPRs.test.js
- Tests PR association from commit messages
- Handles different PR reference patterns (#123, gh-124, etc.)
- Deduplicates PRs when referenced multiple times
- Handles PR fetch failures gracefully
- Returns empty array when no PR references found

#### generateReleaseNotes.test.js
- Tests AI-powered release notes generation
- Tests fallback release notes when AI fails
- Handles empty commits and PRs
- Tests prompt construction with commit/PR data
- Tests commit message truncation

#### createReleaseBranch.test.js
- Tests branch creation from source branch
- Handles API errors for both getRef and createRef
- Works with different branch names

#### index.test.js
- Tests module exports
- Ensures all functions are properly exported

### 2. Integration Tests (1 test file)

#### integration.test.js
- Tests the complete workflow end-to-end
- Mocks all external dependencies
- Verifies all GitHub API calls are made correctly
- Tests error handling and fallback scenarios
- Verifies output values are set correctly
- Tests timestamped naming
- Handles missing inputs

## Running Tests

### Basic Commands

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- getCommitsBetweenBranches.test.js
```

### Test Scripts

```bash
# Run comprehensive test suite
./scripts/test.sh
```

## Mock Strategy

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
- `createMockPRResponse()`: Creates mock PR API responses

### Mock Data
- Sample commits with different message formats
- Sample PRs with various metadata
- Mock Gemini API responses
- Mock GitHub context and inputs

## Test Environment

- **Framework**: Jest
- **Environment**: Node.js
- **Coverage**: Istanbul
- **Mocking**: jest-mock-extended
- **Timeout**: 10 seconds

## Best Practices

1. **Isolation**: Each test is isolated with fresh mocks
2. **Clarity**: Test names clearly describe what is being tested
3. **Coverage**: Both success and failure scenarios are tested
4. **Maintainability**: Tests are organized by functionality
5. **Documentation**: Complex test scenarios are well-documented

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

# Run with coverage and debug
npm run test:coverage -- --verbose
```

## Continuous Integration

The tests are designed to run in CI environments:
- No external dependencies required
- All external services are mocked
- Tests run in isolated environment
- Coverage reports generated automatically

## Adding New Tests

When adding new functionality:

1. Create unit tests for individual functions
2. Add integration tests for new workflows
3. Update mock data if needed
4. Ensure error scenarios are covered
5. Update this documentation
6. Maintain high coverage standards

## Test Results

All tests pass successfully:
- ✅ 32 tests passing
- ✅ 6 test suites passing
- ✅ 98.86% code coverage
- ✅ No test failures
- ✅ No linting errors

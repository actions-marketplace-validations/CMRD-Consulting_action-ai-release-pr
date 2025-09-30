// Test setup file
const { mockDeep } = require('jest-mock-extended');

// Mock @actions/core
jest.mock('@actions/core', () => ({
  getInput: jest.fn(),
  setOutput: jest.fn(),
  setFailed: jest.fn(),
  info: jest.fn(),
  warning: jest.fn(),
  error: jest.fn(),
}));

// Mock @actions/github
jest.mock('@actions/github', () => ({
  getOctokit: jest.fn(() => mockDeep()),
  context: {
    repo: {
      owner: 'test-owner',
      repo: 'test-repo',
    },
  },
}));

// Mock axios
jest.mock('axios', () => ({
  post: jest.fn(),
}));

// Global test utilities
global.createMockCommit = (sha, message, author = 'Test Author') => ({
  sha,
  commit: {
    message,
    author: { name: author },
  },
});

global.createMockPR = (number, title, author = 'test-user', merged = true) => ({
  number,
  title,
  user: { login: author },
  merged_at: merged ? '2024-01-01T00:00:00Z' : null,
});

global.createMockComparison = (commits = []) => ({
  data: {
    commits,
  },
});

global.createMockPRResponse = (number, title, author = 'test-user') => ({
  data: {
    number,
    title,
    user: { login: author },
    merged_at: '2024-01-01T00:00:00Z',
  },
});

global.createMockRef = (sha = 'abc123') => ({
  data: {
    object: { sha },
  },
});

global.createMockPRCreateResponse = (number, html_url, head_sha) => ({
  data: {
    number,
    html_url,
    head: { sha: head_sha },
  },
});

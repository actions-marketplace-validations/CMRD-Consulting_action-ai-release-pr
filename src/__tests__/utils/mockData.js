// Mock data for tests
const mockCommits = [
  {
    sha: "abc123def456",
    commit: {
      message:
        "feat: add new feature\n\nThis commit adds a new feature to the application.",
      author: { name: "John Doe" },
    },
  },
  {
    sha: "def456ghi789",
    commit: {
      message: "fix: resolve bug in authentication\n\nFixes #123",
      author: { name: "Jane Smith" },
    },
  },
  {
    sha: "ghi789jkl012",
    commit: {
      message: "docs: update README\n\nUpdates documentation for new feature.",
      author: { name: "Bob Wilson" },
    },
  },
];

const mockPRs = [
  {
    number: 123,
    title: "Add new authentication feature",
    user: { login: "johndoe" },
    merged_at: "2024-01-01T10:00:00Z",
  },
  {
    number: 124,
    title: "Fix login bug",
    user: { login: "janesmith" },
    merged_at: "2024-01-02T11:00:00Z",
  },
];

const mockGeminiResponse = {
  data: {
    candidates: [
      {
        content: {
          parts: [
            {
              text: `## 🚀 New Features\n- Added new authentication system\n- Improved user experience\n\n## 🐛 Bug Fixes\n- Fixed login issues\n- Resolved authentication bugs\n\n## 📚 Documentation\n- Updated README with new features`,
            },
          ],
        },
      },
    ],
  },
};

const mockGitHubContext = {
  repo: {
    owner: "test-owner",
    repo: "test-repo",
  },
};

const mockInputs = {
  labels: "release,automated",
  production_branch: "main",
  develop_branch: "develop",
  gemini_api_key: "test-api-key",
  gemini_api_url:
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
  github_token: "test-github-token",
};

// Helper functions for creating mock data
const createMockCommit = (sha, message, author = 'Test Author') => ({
  sha,
  commit: {
    message,
    author: { name: author },
  },
});

const createMockPR = (number, title, user = 'testuser', mergedAt = '2024-01-01T10:00:00Z') => ({
  number,
  title,
  user: { login: user },
  merged_at: mergedAt,
});

const createMockRef = (ref, sha = 'abc123def456') => ({
  ref,
  object: { sha },
});

const createMockComparison = (commits = []) => ({
  data: {
    commits,
  },
});

const createMockPRResponse = (pr) => ({
  data: pr,
});

module.exports = {
  mockCommits,
  mockPRs,
  mockGeminiResponse,
  mockGitHubContext,
  mockInputs,
  createMockCommit,
  createMockPR,
  createMockRef,
  createMockComparison,
  createMockPRResponse,
};

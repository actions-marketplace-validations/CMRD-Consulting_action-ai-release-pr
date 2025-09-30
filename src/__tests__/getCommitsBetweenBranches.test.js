const { mockDeep } = require('jest-mock-extended');
const { createMockCommit, createMockComparison } = require('./utils/mockData');

// Import the function we want to test
// We'll need to extract this function from the main file for testing
const getCommitsBetweenBranches = require('../index').getCommitsBetweenBranches;

describe('getCommitsBetweenBranches', () => {
  let mockOctokit;

  beforeEach(() => {
    mockOctokit = mockDeep();
    jest.clearAllMocks();
  });

  it('should return commits when comparison is successful', async () => {
    const mockCommits = [
      createMockCommit('abc123', 'feat: add new feature', 'John Doe'),
      createMockCommit('def456', 'fix: resolve bug', 'Jane Smith'),
    ];

    mockOctokit.rest.repos.compareCommits.mockResolvedValue(createMockComparison(mockCommits));

    const result = await getCommitsBetweenBranches(
      mockOctokit,
      'test-owner',
      'test-repo',
      'main',
      'develop',
    );

    expect(result).toEqual(mockCommits);
    expect(mockOctokit.rest.repos.compareCommits).toHaveBeenCalledWith({
      owner: 'test-owner',
      repo: 'test-repo',
      base: 'main',
      head: 'develop',
    });
  });

  it('should return empty array when no commits found', async () => {
    mockOctokit.rest.repos.compareCommits.mockResolvedValue(createMockComparison([]));

    const result = await getCommitsBetweenBranches(
      mockOctokit,
      'test-owner',
      'test-repo',
      'main',
      'develop',
    );

    expect(result).toEqual([]);
  });

  it('should return empty array and log warning when API call fails', async () => {
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
    const error = new Error('API Error');

    mockOctokit.rest.repos.compareCommits.mockRejectedValue(error);

    const result = await getCommitsBetweenBranches(
      mockOctokit,
      'test-owner',
      'test-repo',
      'main',
      'develop',
    );

    expect(result).toEqual([]);
    expect(consoleSpy).toHaveBeenCalledWith(
      'Could not get commits between main and develop: API Error',
    );

    consoleSpy.mockRestore();
  });

  it('should handle undefined commits in response', async () => {
    mockOctokit.rest.repos.compareCommits.mockResolvedValue({
      data: {},
    });

    const result = await getCommitsBetweenBranches(
      mockOctokit,
      'test-owner',
      'test-repo',
      'main',
      'develop',
    );

    expect(result).toEqual([]);
  });
});

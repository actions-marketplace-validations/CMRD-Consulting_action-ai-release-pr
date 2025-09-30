const { mockDeep } = require('jest-mock-extended');
const { getAssociatedPRs } = require('../index');
const { createMockCommit, createMockPR, createMockPRResponse } = require('./utils/mockData');

describe('getAssociatedPRs', () => {
  let mockOctokit;

  beforeEach(() => {
    mockOctokit = mockDeep();
    jest.clearAllMocks();
  });

  it('should find and return associated PRs from commit messages', async () => {
    const mockCommits = [
      createMockCommit('abc123', 'feat: add new feature\n\nCloses #123'),
      createMockCommit('def456', 'fix: resolve bug\n\nFixes #124'),
      createMockCommit('ghi789', 'docs: update README\n\nNo PR reference'),
    ];

    createMockPR(123, 'Add new feature', 'johndoe');
    createMockPR(124, 'Fix bug', 'janesmith');

    mockOctokit.rest.pulls.get
      .mockResolvedValueOnce(
        createMockPRResponse({ number: 123, title: 'Add new feature', user: { login: 'johndoe' } }),
      )
      .mockResolvedValueOnce(
        createMockPRResponse({ number: 124, title: 'Fix bug', user: { login: 'janesmith' } }),
      );

    const result = await getAssociatedPRs(mockOctokit, 'test-owner', 'test-repo', mockCommits);

    expect(result).toHaveLength(2);
    expect(result[0].number).toBe(123);
    expect(result[1].number).toBe(124);
    expect(mockOctokit.rest.pulls.get).toHaveBeenCalledTimes(2);
  });

  it('should handle different PR reference patterns', async () => {
    const mockCommits = [
      createMockCommit('abc123', 'feat: add feature\n\nCloses #123'),
      createMockCommit('def456', 'fix: bug\n\nFixes gh-124'),
      createMockCommit('ghi789', 'docs: update\n\nResolves #125'),
    ];

    mockOctokit.rest.pulls.get
      .mockResolvedValue(
        createMockPRResponse({ number: 123, title: 'PR 123', user: { login: 'user1' } }),
      )
      .mockResolvedValue(
        createMockPRResponse({ number: 124, title: 'PR 124', user: { login: 'user2' } }),
      )
      .mockResolvedValue(
        createMockPRResponse({ number: 125, title: 'PR 125', user: { login: 'user3' } }),
      );

    const result = await getAssociatedPRs(mockOctokit, 'test-owner', 'test-repo', mockCommits);

    expect(result).toHaveLength(3);
    expect(mockOctokit.rest.pulls.get).toHaveBeenCalledTimes(3);
  });

  it('should deduplicate PRs when referenced multiple times', async () => {
    const mockCommits = [
      createMockCommit('abc123', 'feat: add feature\n\nCloses #123'),
      createMockCommit('def456', 'fix: bug\n\nAlso fixes #123'),
    ];

    mockOctokit.rest.pulls.get.mockResolvedValue(
      createMockPRResponse({ number: 123, title: 'PR 123', user: { login: 'user1' } }),
    );

    const result = await getAssociatedPRs(mockOctokit, 'test-owner', 'test-repo', mockCommits);

    expect(result).toHaveLength(1);
    expect(result[0].number).toBe(123);
    expect(mockOctokit.rest.pulls.get).toHaveBeenCalledTimes(1);
  });

  it('should handle PR fetch failures gracefully', async () => {
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
    const mockCommits = [
      createMockCommit('abc123', 'feat: add feature\n\nCloses #123'),
      createMockCommit('def456', 'fix: bug\n\nFixes #124'),
    ];

    mockOctokit.rest.pulls.get
      .mockResolvedValueOnce(
        createMockPRResponse({ number: 123, title: 'PR 123', user: { login: 'user1' } }),
      )
      .mockRejectedValueOnce(new Error('PR not found'));

    const result = await getAssociatedPRs(mockOctokit, 'test-owner', 'test-repo', mockCommits);

    expect(result).toHaveLength(1);
    expect(result[0].number).toBe(123);
    expect(consoleSpy).toHaveBeenCalledWith('Could not fetch PR #124: PR not found');

    consoleSpy.mockRestore();
  });

  it('should return empty array when no PR references found', async () => {
    const mockCommits = [
      createMockCommit('abc123', 'feat: add feature'),
      createMockCommit('def456', 'fix: bug'),
    ];

    const result = await getAssociatedPRs(mockOctokit, 'test-owner', 'test-repo', mockCommits);

    expect(result).toEqual([]);
    expect(mockOctokit.rest.pulls.get).not.toHaveBeenCalled();
  });

  it('should handle empty commits array', async () => {
    const result = await getAssociatedPRs(mockOctokit, 'test-owner', 'test-repo', []);

    expect(result).toEqual([]);
    expect(mockOctokit.rest.pulls.get).not.toHaveBeenCalled();
  });
});

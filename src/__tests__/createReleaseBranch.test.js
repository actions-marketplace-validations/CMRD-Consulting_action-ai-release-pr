const { mockDeep } = require('jest-mock-extended');
const { createReleaseBranch } = require('../index');
const { createMockRef } = require('./utils/mockData');

describe('createReleaseBranch', () => {
  let mockOctokit;

  beforeEach(() => {
    mockOctokit = mockDeep();
    jest.clearAllMocks();
  });

  it('should create a new branch from source branch', async () => {
    const sourceSha = 'abc123def456';
    mockOctokit.rest.git.getRef.mockResolvedValue({
      data: createMockRef('refs/heads/develop', sourceSha),
    });
    mockOctokit.rest.git.createRef.mockResolvedValue({});

    await createReleaseBranch(
      mockOctokit,
      'test-owner',
      'test-repo',
      'develop',
      'release/2024-01-01T00-00-00-000Z',
    );

    expect(mockOctokit.rest.git.getRef).toHaveBeenCalledWith({
      owner: 'test-owner',
      repo: 'test-repo',
      ref: 'heads/develop',
    });

    expect(mockOctokit.rest.git.createRef).toHaveBeenCalledWith({
      owner: 'test-owner',
      repo: 'test-repo',
      ref: 'refs/heads/release/2024-01-01T00-00-00-000Z',
      sha: sourceSha,
    });
  });

  it('should handle API errors when getting source branch', async () => {
    const error = new Error('Branch not found');
    mockOctokit.rest.git.getRef.mockRejectedValue(error);

    await expect(
      createReleaseBranch(
        mockOctokit,
        'test-owner',
        'test-repo',
        'nonexistent-branch',
        'release/2024-01-01T00-00-00-000Z',
      ),
    ).rejects.toThrow('Branch not found');
  });

  it('should handle API errors when creating new branch', async () => {
    const sourceSha = 'abc123def456';
    mockOctokit.rest.git.getRef.mockResolvedValue({
      data: createMockRef('refs/heads/develop', sourceSha),
    });

    const error = new Error('Branch already exists');
    mockOctokit.rest.git.createRef.mockRejectedValue(error);

    await expect(
      createReleaseBranch(
        mockOctokit,
        'test-owner',
        'test-repo',
        'develop',
        'release/2024-01-01T00-00-00-000Z',
      ),
    ).rejects.toThrow('Branch already exists');
  });

  it('should work with different branch names', async () => {
    const sourceSha = 'abc123def456';
    mockOctokit.rest.git.getRef.mockResolvedValue({
      data: createMockRef('refs/heads/develop', sourceSha),
    });
    mockOctokit.rest.git.createRef.mockResolvedValue({});

    await createReleaseBranch(
      mockOctokit,
      'test-owner',
      'test-repo',
      'main',
      'release/feature-branch',
    );

    expect(mockOctokit.rest.git.getRef).toHaveBeenCalledWith({
      owner: 'test-owner',
      repo: 'test-repo',
      ref: 'heads/main',
    });

    expect(mockOctokit.rest.git.createRef).toHaveBeenCalledWith({
      owner: 'test-owner',
      repo: 'test-repo',
      ref: 'refs/heads/release/feature-branch',
      sha: sourceSha,
    });
  });
});

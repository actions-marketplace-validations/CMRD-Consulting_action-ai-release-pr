const { createDraftRelease } = require('../index');

describe('createDraftRelease', () => {
  let mockOctokit;

  beforeEach(() => {
    mockOctokit = {
      rest: {
        repos: {
          createRelease: jest.fn(),
        },
      },
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create a draft release with correct parameters', async () => {
    const mockRelease = {
      id: 12345,
      html_url: 'https://github.com/owner/repo/releases/tag/v1.0.0',
      tag_name: 'v1.0.0',
      name: 'Release v1.0.0',
      body: 'Release notes content',
      draft: true,
      prerelease: false,
    };

    mockOctokit.rest.repos.createRelease.mockResolvedValue({
      data: mockRelease,
    });

    const result = await createDraftRelease(
      mockOctokit,
      'owner',
      'repo',
      'v1.0.0',
      'Release v1.0.0',
      'Release notes content',
    );

    expect(mockOctokit.rest.repos.createRelease).toHaveBeenCalledWith({
      owner: 'owner',
      repo: 'repo',
      tag_name: 'v1.0.0',
      name: 'Release v1.0.0',
      body: 'Release notes content',
      draft: true,
      prerelease: false,
    });

    expect(result).toEqual(mockRelease);
  });

  it('should handle API errors gracefully', async () => {
    const error = new Error('API Error');
    mockOctokit.rest.repos.createRelease.mockRejectedValue(error);

    await expect(
      createDraftRelease(
        mockOctokit,
        'owner',
        'repo',
        'v1.0.0',
        'Release v1.0.0',
        'Release notes content',
      ),
    ).rejects.toThrow('API Error');

    expect(mockOctokit.rest.repos.createRelease).toHaveBeenCalledWith({
      owner: 'owner',
      repo: 'repo',
      tag_name: 'v1.0.0',
      name: 'Release v1.0.0',
      body: 'Release notes content',
      draft: true,
      prerelease: false,
    });
  });

  it('should create draft release with minimal parameters', async () => {
    const mockRelease = {
      id: 67890,
      html_url: 'https://github.com/owner/repo/releases/tag/Release-2024-01-01T00-00-00-000Z',
      tag_name: 'Release-2024-01-01T00-00-00-000Z',
      name: 'Release 2024-01-01T00-00-00-000Z',
      body: 'Generated release notes',
      draft: true,
      prerelease: false,
    };

    mockOctokit.rest.repos.createRelease.mockResolvedValue({
      data: mockRelease,
    });

    const result = await createDraftRelease(
      mockOctokit,
      'test-owner',
      'test-repo',
      'Release-2024-01-01T00-00-00-000Z',
      'Release 2024-01-01T00-00-00-000Z',
      'Generated release notes',
    );

    expect(result).toEqual(mockRelease);
    expect(result.draft).toBe(true);
    expect(result.prerelease).toBe(false);
  });
});

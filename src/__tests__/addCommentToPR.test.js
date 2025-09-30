const { addCommentToPR } = require('../index');

describe('addCommentToPR', () => {
  let mockOctokit;

  beforeEach(() => {
    mockOctokit = {
      rest: {
        issues: {
          createComment: jest.fn(),
        },
      },
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create a comment with release link', async () => {
    const mockComment = {
      id: 12345,
      body: 'Test comment',
    };

    mockOctokit.rest.issues.createComment.mockResolvedValue({
      data: mockComment,
    });

    await addCommentToPR(
      mockOctokit,
      'owner',
      'repo',
      123,
      'https://github.com/owner/repo/releases/tag/v1.0.0',
      'v1.0.0',
    );

    expect(mockOctokit.rest.issues.createComment).toHaveBeenCalledWith({
      owner: 'owner',
      repo: 'repo',
      issue_number: 123,
      body: expect.stringContaining('🚀 Draft Release Created'),
    });

    expect(mockOctokit.rest.issues.createComment).toHaveBeenCalledWith({
      owner: 'owner',
      repo: 'repo',
      issue_number: 123,
      body: expect.stringContaining('[v1.0.0](https://github.com/owner/repo/releases/tag/v1.0.0)'),
    });
  });

  it('should handle API errors gracefully', async () => {
    const error = new Error('API Error');
    mockOctokit.rest.issues.createComment.mockRejectedValue(error);

    // Should not throw error
    await expect(
      addCommentToPR(
        mockOctokit,
        'owner',
        'repo',
        123,
        'https://github.com/owner/repo/releases/tag/v1.0.0',
        'v1.0.0',
      ),
    ).resolves.not.toThrow();

    expect(mockOctokit.rest.issues.createComment).toHaveBeenCalledWith({
      owner: 'owner',
      repo: 'repo',
      issue_number: 123,
      body: expect.stringContaining('🚀 Draft Release Created'),
    });
  });

  it('should include proper markdown formatting', async () => {
    mockOctokit.rest.issues.createComment.mockResolvedValue({
      data: { id: 12345 },
    });

    await addCommentToPR(
      mockOctokit,
      'owner',
      'repo',
      123,
      'https://github.com/owner/repo/releases/tag/v1.0.0',
      'v1.0.0',
    );

    const callArgs = mockOctokit.rest.issues.createComment.mock.calls[0][0];
    const body = callArgs.body;

    expect(body).toContain('## 🚀 Draft Release Created');
    expect(body).toContain('**Release:**');
    expect(body).toContain('The release is currently in draft status');
    expect(body).toContain('*This comment was automatically added by the Release PR Creator*');
  });
});

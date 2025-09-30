const core = require('@actions/core');
const github = require('@actions/github');
const axios = require('axios');
const { run } = require('../index');
const { mockCommits, mockPRs, mockAIResponse, mockInputs } = require('./utils/mockData');

describe('Integration Tests - Main Run Function', () => {
  let mockOctokit;

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();

    // Mock core inputs
    core.getInput.mockImplementation(input => mockInputs[input]);

    // Mock GitHub context
    github.context.repo = { owner: 'test-owner', repo: 'test-repo' };

    // Mock octokit
    mockOctokit = {
      rest: {
        repos: {
          compareCommits: jest.fn(),
          createRelease: jest.fn(),
        },
        git: {
          getRef: jest.fn(),
          createRef: jest.fn(),
        },
        pulls: {
          create: jest.fn(),
          get: jest.fn(),
        },
        issues: {
          addLabels: jest.fn(),
        },
      },
    };

    github.getOctokit.mockReturnValue(mockOctokit);

    // Mock axios for Gemini API
    axios.post.mockResolvedValue(mockAIResponse);
  });

  it('should complete full workflow successfully', async () => {
    // Mock all GitHub API calls
    mockOctokit.rest.repos.compareCommits.mockResolvedValue({
      data: { commits: mockCommits },
    });

    mockOctokit.rest.pulls.get.mockResolvedValue({
      data: mockPRs[0],
    });

    mockOctokit.rest.git.getRef.mockResolvedValue({
      data: { object: { sha: 'source-sha' } },
    });

    mockOctokit.rest.git.createRef.mockResolvedValue({});

    mockOctokit.rest.pulls.create.mockResolvedValue({
      data: {
        number: 456,
        html_url: 'https://github.com/test-owner/test-repo/pull/456',
        head: { sha: 'head-sha' },
      },
    });

    mockOctokit.rest.issues.addLabels.mockResolvedValue({});

    mockOctokit.rest.git.createRef.mockResolvedValue({});

    mockOctokit.rest.repos.createRelease.mockResolvedValue({
      data: {
        id: 12345,
        html_url:
          'https://github.com/test-owner/test-repo/releases/tag/Release-2025-09-30T17-54-09-128Z',
        tag_name: 'Release-2025-09-30T17-54-09-128Z',
        name: 'Release 2025-09-30T17-54-09-128Z',
        body: 'Generated release notes',
        draft: true,
        prerelease: false,
      },
    });

    await run();

    // Verify all API calls were made
    expect(mockOctokit.rest.repos.compareCommits).toHaveBeenCalledWith({
      owner: 'test-owner',
      repo: 'test-repo',
      base: 'main',
      head: 'develop',
    });

    expect(mockOctokit.rest.pulls.create).toHaveBeenCalledWith({
      owner: 'test-owner',
      repo: 'test-repo',
      title: expect.stringContaining('Release'),
      head: expect.stringContaining('release/'),
      base: 'main',
      body: expect.stringContaining('## Release Notes'),
    });

    expect(mockOctokit.rest.issues.addLabels).toHaveBeenCalledWith({
      owner: 'test-owner',
      repo: 'test-repo',
      issue_number: 456,
      labels: ['release', 'automated'],
    });

    // Verify outputs were set
    expect(core.setOutput).toHaveBeenCalledWith('pr_number', 456);
    expect(core.setOutput).toHaveBeenCalledWith(
      'pr_url',
      'https://github.com/test-owner/test-repo/pull/456',
    );
    expect(core.setOutput).toHaveBeenCalledWith(
      'release_branch',
      expect.stringContaining('release/'),
    );
    expect(core.setOutput).toHaveBeenCalledWith('release_tag', expect.stringContaining('Release-'));
    expect(core.setOutput).toHaveBeenCalledWith('release_notes', expect.any(String));
    expect(core.setOutput).toHaveBeenCalledWith(
      'draft_release_url',
      expect.stringContaining('releases/tag/'),
    );
    expect(core.setOutput).toHaveBeenCalledWith('draft_release_id', 12345);
  });

  it('should handle Gemini API failure and use fallback', async () => {
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

    // Mock GitHub API calls
    mockOctokit.rest.repos.compareCommits.mockResolvedValue({
      data: { commits: mockCommits },
    });

    mockOctokit.rest.pulls.get.mockResolvedValue({
      data: mockPRs[0],
    });

    mockOctokit.rest.git.getRef.mockResolvedValue({
      data: { object: { sha: 'source-sha' } },
    });

    mockOctokit.rest.git.createRef.mockResolvedValue({});

    mockOctokit.rest.pulls.create.mockResolvedValue({
      data: {
        number: 456,
        html_url: 'https://github.com/test-owner/test-repo/pull/456',
        head: { sha: 'head-sha' },
      },
    });

    mockOctokit.rest.issues.addLabels.mockResolvedValue({});

    mockOctokit.rest.git.createRef.mockResolvedValue({});

    mockOctokit.rest.repos.createRelease.mockResolvedValue({
      data: {
        id: 12345,
        html_url:
          'https://github.com/test-owner/test-repo/releases/tag/Release-2025-09-30T17-54-09-133Z',
        tag_name: 'Release-2025-09-30T17-54-09-133Z',
        name: 'Release 2025-09-30T17-54-09-133Z',
        body: 'Generated release notes',
        draft: true,
        prerelease: false,
      },
    });

    // Mock Gemini API failure
    axios.post.mockRejectedValue(new Error('Gemini API Error'));

    await run();

    // Verify fallback was used
    expect(consoleSpy).toHaveBeenCalledWith(
      'Gemini release notes generation failed: Gemini API Error',
    );

    // Verify PR was still created with fallback notes
    expect(mockOctokit.rest.pulls.create).toHaveBeenCalledWith({
      owner: 'test-owner',
      repo: 'test-repo',
      title: expect.stringContaining('Release'),
      head: expect.stringContaining('release/'),
      base: 'main',
      body: expect.stringContaining("## What's Changed"),
    });

    consoleSpy.mockRestore();
  });

  it('should handle no commits found', async () => {
    // Mock empty commits
    mockOctokit.rest.repos.compareCommits.mockResolvedValue({
      data: { commits: [] },
    });

    mockOctokit.rest.git.getRef.mockResolvedValue({
      data: { object: { sha: 'source-sha' } },
    });

    mockOctokit.rest.git.createRef.mockResolvedValue({});

    mockOctokit.rest.pulls.create.mockResolvedValue({
      data: {
        number: 456,
        html_url: 'https://github.com/test-owner/test-repo/pull/456',
        head: { sha: 'head-sha' },
      },
    });

    mockOctokit.rest.issues.addLabels.mockResolvedValue({});

    mockOctokit.rest.git.createRef.mockResolvedValue({});

    mockOctokit.rest.repos.createRelease.mockResolvedValue({
      data: {
        id: 12345,
        html_url:
          'https://github.com/test-owner/test-repo/releases/tag/Release-2025-09-30T17-54-09-134Z',
        tag_name: 'Release-2025-09-30T17-54-09-134Z',
        name: 'Release 2025-09-30T17-54-09-134Z',
        body: 'Generated release notes',
        draft: true,
        prerelease: false,
      },
    });

    await run();

    // Verify PR was created with empty release notes
    expect(mockOctokit.rest.pulls.create).toHaveBeenCalledWith({
      owner: 'test-owner',
      repo: 'test-repo',
      title: expect.stringContaining('Release'),
      head: expect.stringContaining('release/'),
      base: 'main',
      body: expect.stringContaining('This release includes 0 commits and 0 pull requests'),
    });
  });

  it('should handle GitHub API errors gracefully', async () => {
    const error = new Error('GitHub API Error');
    mockOctokit.rest.repos.compareCommits.mockRejectedValue(error);

    await run();

    // The error is caught and handled gracefully, so setFailed should be called
    expect(core.setFailed).toHaveBeenCalled();
  });

  it('should handle missing inputs', async () => {
    core.getInput.mockImplementation(input => {
      if (input === 'production_branch') {
        return '';
      }
      return mockInputs[input];
    });

    await run();

    expect(core.setFailed).toHaveBeenCalledWith(expect.any(String));
  });

  it('should create timestamped names correctly', async () => {
    const mockDate = new Date('2024-01-01T12:00:00.000Z');
    jest.spyOn(global, 'Date').mockImplementation(() => mockDate);

    // Mock all API calls
    mockOctokit.rest.repos.compareCommits.mockResolvedValue({
      data: { commits: [] },
    });

    mockOctokit.rest.git.getRef.mockResolvedValue({
      data: { object: { sha: 'source-sha' } },
    });

    mockOctokit.rest.git.createRef.mockResolvedValue({});

    mockOctokit.rest.pulls.create.mockResolvedValue({
      data: {
        number: 456,
        html_url: 'https://github.com/test-owner/test-repo/pull/456',
        head: { sha: 'head-sha' },
      },
    });

    mockOctokit.rest.issues.addLabels.mockResolvedValue({});

    mockOctokit.rest.git.createRef.mockResolvedValue({});

    mockOctokit.rest.repos.createRelease.mockResolvedValue({
      data: {
        id: 12345,
        html_url:
          'https://github.com/test-owner/test-repo/releases/tag/Release-2024-01-01T12-00-00-000Z',
        tag_name: 'Release-2024-01-01T12-00-00-000Z',
        name: 'Release 2024-01-01T12-00-00-000Z',
        body: 'Generated release notes',
        draft: true,
        prerelease: false,
      },
    });

    await run();

    // Verify timestamped naming
    expect(mockOctokit.rest.pulls.create).toHaveBeenCalledWith({
      owner: 'test-owner',
      repo: 'test-repo',
      title: 'Release 2024-01-01T12-00-00-000Z',
      head: 'release/2024-01-01T12-00-00-000Z',
      base: 'main',
      body: expect.any(String),
    });

    expect(core.setOutput).toHaveBeenCalledWith('release_tag', 'Release-2024-01-01T12-00-00-000Z');

    global.Date.mockRestore();
  });
});

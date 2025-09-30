const axios = require('axios');
const { generateReleaseNotes, generateFallbackReleaseNotes } = require('../index');
const { mockCommits, mockPRs, mockGeminiResponse, createMockCommit } = require('./utils/mockData');

describe('generateReleaseNotes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should generate release notes using Gemini API', async () => {
    axios.post.mockResolvedValue(mockGeminiResponse);

    const result = await generateReleaseNotes(
      mockCommits,
      mockPRs,
      'test-api-key',
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
    );

    expect(result).toBe(mockGeminiResponse.data.candidates[0].content.parts[0].text);
    expect(axios.post).toHaveBeenCalledWith(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
      expect.objectContaining({
        contents: [
          {
            parts: [
              {
                text: expect.stringContaining('Generate professional release notes'),
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2000,
        },
      }),
      expect.objectContaining({
        headers: {
          'Content-Type': 'application/json',
        },
        params: {
          key: 'test-api-key',
        },
      }),
    );
  });

  it('should include commit and PR data in the prompt', async () => {
    axios.post.mockResolvedValue(mockGeminiResponse);

    await generateReleaseNotes(
      mockCommits,
      mockPRs,
      'test-api-key',
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
    );

    const callArgs = axios.post.mock.calls[0];
    const prompt = callArgs[1].contents[0].parts[0].text;

    expect(prompt).toContain('Commits (3):');
    expect(prompt).toContain('abc123d: feat: add new feature (by John Doe)');
    expect(prompt).toContain('def456g: fix: resolve bug in authentication (by Jane Smith)');
    expect(prompt).toContain('Pull Requests (2):');
    expect(prompt).toContain('#123: Add new authentication feature (by johndoe)');
    expect(prompt).toContain('#124: Fix login bug (by janesmith)');
  });

  it('should fallback to basic release notes when Gemini API fails', async () => {
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
    axios.post.mockRejectedValue(new Error('API Error'));

    const result = await generateReleaseNotes(
      mockCommits,
      mockPRs,
      'test-api-key',
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
    );

    expect(result).toContain("## What's Changed");
    expect(result).toContain('### Pull Requests');
    expect(result).toContain('#123: Add new authentication feature by @johndoe');
    expect(result).toContain('#124: Fix login bug by @janesmith');
    expect(consoleSpy).toHaveBeenCalledWith('Gemini release notes generation failed: API Error');

    consoleSpy.mockRestore();
  });

  it('should handle empty commits and PRs', async () => {
    axios.post.mockResolvedValue(mockGeminiResponse);

    await generateReleaseNotes(
      [],
      [],
      'test-api-key',
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
    );

    const callArgs = axios.post.mock.calls[0];
    const prompt = callArgs[1].contents[0].parts[0].text;

    expect(prompt).toContain('Commits (0):');
    expect(prompt).toContain('Pull Requests (0):');
  });
});

describe('generateFallbackReleaseNotes', () => {
  it('should generate basic release notes with PRs and commits', () => {
    const result = generateFallbackReleaseNotes(mockCommits, mockPRs);

    expect(result).toContain("## What's Changed");
    expect(result).toContain('### Pull Requests');
    expect(result).toContain('#123: Add new authentication feature by @johndoe');
    expect(result).toContain('#124: Fix login bug by @janesmith');
    expect(result).toContain('### Commits');
    expect(result).toContain('abc123d: feat: add new feature');
    expect(result).toContain('def456g: fix: resolve bug in authentication');
  });

  it('should handle only PRs without commits', () => {
    const result = generateFallbackReleaseNotes([], mockPRs);

    expect(result).toContain("## What's Changed");
    expect(result).toContain('### Pull Requests');
    expect(result).toContain('#123: Add new authentication feature by @johndoe');
    expect(result).not.toContain('### Commits');
  });

  it('should handle only commits without PRs', () => {
    const result = generateFallbackReleaseNotes(mockCommits, []);

    expect(result).toContain("## What's Changed");
    expect(result).not.toContain('### Pull Requests');
    expect(result).toContain('### Commits');
    expect(result).toContain('abc123d: feat: add new feature');
  });

  it('should limit commits to 10 and show count for more', () => {
    const manyCommits = Array.from({ length: 15 }, (_, i) =>
      createMockCommit(`sha${i}`, `commit ${i}`, `author${i}`),
    );

    const result = generateFallbackReleaseNotes(manyCommits, []);

    expect(result).toContain('... and 5 more commits');
    expect((result.match(/- sha\d+: commit \d+/g) || []).length).toBe(10);
  });

  it('should handle empty inputs', () => {
    const result = generateFallbackReleaseNotes([], []);

    expect(result).toContain("## What's Changed");
    expect(result).not.toContain('### Pull Requests');
    expect(result).not.toContain('### Commits');
  });

  it('should extract first line from commit messages', () => {
    const commitsWithMultiLineMessages = [
      createMockCommit(
        'abc123',
        'feat: add feature\n\nDetailed description\n\nMore details',
        'Author',
      ),
    ];

    const result = generateFallbackReleaseNotes(commitsWithMultiLineMessages, []);

    expect(result).toContain('abc123: feat: add feature');
    expect(result).not.toContain('Detailed description');
  });
});

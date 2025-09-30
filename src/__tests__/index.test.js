const index = require('../index');

describe('Index Module Exports', () => {
  it('should export all required functions', () => {
    expect(typeof index.run).toBe('function');
    expect(typeof index.getCommitsBetweenBranches).toBe('function');
    expect(typeof index.getAssociatedPRs).toBe('function');
    expect(typeof index.generateReleaseNotes).toBe('function');
    expect(typeof index.generateFallbackReleaseNotes).toBe('function');
    expect(typeof index.createReleaseBranch).toBe('function');
    expect(typeof index.createDraftRelease).toBe('function');
    expect(typeof index.addCommentToPR).toBe('function');
  });

  it('should have the correct number of exports', () => {
    const exportedFunctions = Object.keys(index);
    expect(exportedFunctions).toHaveLength(8);
  });
});

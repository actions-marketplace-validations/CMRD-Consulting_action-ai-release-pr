const core = require('@actions/core');
const github = require('@actions/github');
const axios = require('axios');

async function run() {
  try {
    // Get inputs
    const labels = core
      .getInput('labels')
      ?.split(',')
      .map(label => label.trim()) || ['release'];
    const productionBranch = core.getInput('production_branch');
    const developBranch = core.getInput('develop_branch');
    const geminiApiKey = core.getInput('gemini_api_key');
    const geminiApiUrl = core.getInput('gemini_api_url');
    const githubToken = core.getInput('github_token');

    // Initialize GitHub client
    const octokit = github.getOctokit(githubToken);
    const { owner, repo } = github.context.repo;

    // Generate timestamp for naming
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const releaseName = `Release ${timestamp}`;
    const releaseTag = `Release-${timestamp}`;

    console.log(`Creating release PR: ${releaseName}`);

    // Get commits between production and develop branches
    const commits = await getCommitsBetweenBranches(
      octokit,
      owner,
      repo,
      productionBranch,
      developBranch,
    );
    console.log(`Found ${commits.length} commits between ${productionBranch} and ${developBranch}`);

    // Get PRs associated with commits
    const prs = await getAssociatedPRs(octokit, owner, repo, commits);
    console.log(`Found ${prs.length} associated PRs`);

    // Generate release notes using Gemini
    const releaseNotes = await generateReleaseNotes(commits, prs, geminiApiKey, geminiApiUrl);
    console.log('Generated release notes using Gemini');

    // Create the release branch
    const releaseBranchName = `release/${timestamp}`;
    await createReleaseBranch(octokit, owner, repo, developBranch, releaseBranchName);
    console.log(`Created release branch: ${releaseBranchName}`);

    // Create the PR body with release notes and detailed changes
    let prBody = `## Release Notes\n\n${releaseNotes}\n\n## Changes\n\nThis release includes ${commits.length} commits and ${prs.length} pull requests.\n\n`;

    // Add detailed PR list
    if (prs.length > 0) {
      prBody += '### Pull Requests\n\n';
      prs.forEach(pr => {
        prBody += `- #${pr.number}: ${pr.title} by @${pr.user.login}\n`;
      });
      prBody += '\n';
    }

    // Add detailed commit list
    if (commits.length > 0) {
      prBody += '### Commits\n\n';
      const recentCommits = commits.slice(0, 20); // Show up to 20 commits
      recentCommits.forEach(commit => {
        const message = commit.commit.message.split('\n')[0]; // First line only
        prBody += `- \`${commit.sha.substring(0, 7)}\`: ${message}\n`;
      });

      if (commits.length > 20) {
        prBody += `\n... and ${commits.length - 20} more commits\n`;
      }
    }

    const { data: pr } = await octokit.rest.pulls.create({
      owner,
      repo,
      title: releaseName,
      head: releaseBranchName,
      base: productionBranch,
      body: prBody,
    });

    console.log(`Created PR: ${pr.html_url}`);

    // Apply labels
    if (labels.length > 0) {
      await octokit.rest.issues.addLabels({
        owner,
        repo,
        issue_number: pr.number,
        labels: labels,
      });
      console.log(`Applied labels: ${labels.join(', ')}`);
    }

    // Create a tag
    await octokit.rest.git.createRef({
      owner,
      repo,
      ref: `refs/tags/${releaseTag}`,
      sha: pr.head.sha,
    });
    console.log(`Created tag: ${releaseTag}`);

    // Create a draft release
    const draftRelease = await createDraftRelease(
      octokit,
      owner,
      repo,
      releaseTag,
      releaseName,
      releaseNotes,
    );
    console.log(`Created draft release: ${draftRelease.html_url}`);

    // Add comment to PR with release link
    await addCommentToPR(octokit, owner, repo, pr.number, draftRelease.html_url, releaseTag);
    console.log(`Added comment to PR #${pr.number} with release link`);

    // Set outputs
    core.setOutput('pr_number', pr.number);
    core.setOutput('pr_url', pr.html_url);
    core.setOutput('release_branch', releaseBranchName);
    core.setOutput('release_tag', releaseTag);
    core.setOutput('release_notes', releaseNotes);
    core.setOutput('draft_release_url', draftRelease.html_url);
    core.setOutput('draft_release_id', draftRelease.id);
  } catch (error) {
    core.setFailed(error.message);
  }
}

async function getCommitsBetweenBranches(octokit, owner, repo, baseBranch, headBranch) {
  try {
    const { data: comparison } = await octokit.rest.repos.compareCommits({
      owner,
      repo,
      base: baseBranch,
      head: headBranch,
    });
    return comparison.commits || [];
  } catch (error) {
    console.warn(`Could not get commits between ${baseBranch} and ${headBranch}: ${error.message}`);
    return [];
  }
}

async function getAssociatedPRs(octokit, owner, repo, commits) {
  const prs = new Map();

  for (const commit of commits) {
    // Try to find PRs by commit message patterns
    const prMatch = commit.commit.message.match(/(?:#|gh-)(\d+)/i);
    if (prMatch) {
      const prNumber = parseInt(prMatch[1]);
      if (!prs.has(prNumber)) {
        try {
          const { data: pr } = await octokit.rest.pulls.get({
            owner,
            repo,
            pull_number: prNumber,
          });
          prs.set(prNumber, pr);
        } catch (error) {
          console.warn(`Could not fetch PR #${prNumber}: ${error.message}`);
        }
      }
    }
  }

  return Array.from(prs.values());
}

async function generateReleaseNotes(commits, prs, apiKey, apiUrl) {
  try {
    // Prepare data for Gemini
    const commitSummaries = commits.map(commit => ({
      sha: commit.sha.substring(0, 7),
      message: commit.commit.message.split('\n')[0], // First line only
      author: commit.commit.author.name,
    }));

    const prSummaries = prs.map(pr => ({
      number: pr.number,
      title: pr.title,
      author: pr.user.login,
      merged_at: pr.merged_at,
    }));

    const prompt = `Generate professional release notes for a software release based on the following information:

Commits (${commitSummaries.length}):
${commitSummaries.map(c => `- ${c.sha}: ${c.message} (by ${c.author})`).join('\n')}

Pull Requests (${prSummaries.length}):
${prSummaries.map(p => `- #${p.number}: ${p.title} (by ${p.author})`).join('\n')}

Please generate concise, professional release notes that:
1. Group related changes logically
2. Use clear, user-friendly language
3. Highlight major features and improvements
4. Include bug fixes and other improvements
5. Keep it under 500 words
6. Do NOT include headers like "## Release Notes" or "## Software Release" - just provide the content
7. Do NOT start with "---" or any other markdown separators

Format the response as markdown without any headers or separators.`;

    const response = await axios.post(
      apiUrl,
      {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2000,
        },
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        params: {
          key: apiKey,
        },
      },
    );

    // Handle Gemini API response structure
    const candidate = response.data.candidates[0];

    // The content should have parts array with text
    if (candidate.content.parts && candidate.content.parts.length > 0) {
      let text = candidate.content.parts[0].text;

      // Remove markdown code block formatting if present
      text = text.replace(/^```markdown\s*\n?/, '').replace(/\n?```\s*$/, '');
      text = text.replace(/^```\s*\n?/, '').replace(/\n?```\s*$/, '');

      return text;
    } else {
      // If no parts, the content might be in a different format
      console.warn('⚠️  Unexpected Gemini response format:', JSON.stringify(candidate.content));
      throw new Error('Invalid Gemini response format');
    }
  } catch (error) {
    console.warn(`Gemini release notes generation failed: ${error.message}`);
    return generateFallbackReleaseNotes(commits, prs);
  }
}

function generateFallbackReleaseNotes(commits, prs) {
  let notes = "## What's Changed\n\n";

  if (prs.length > 0) {
    notes += '### Pull Requests\n';
    prs.forEach(pr => {
      notes += `- #${pr.number}: ${pr.title} by @${pr.user.login}\n`;
    });
    notes += '\n';
  }

  if (commits.length > 0) {
    notes += '### Commits\n';
    const recentCommits = commits.slice(0, 10); // Show only recent commits
    recentCommits.forEach(commit => {
      const message = commit.commit.message.split('\n')[0];
      notes += `- ${commit.sha.substring(0, 7)}: ${message}\n`;
    });

    if (commits.length > 10) {
      notes += `\n... and ${commits.length - 10} more commits\n`;
    }
  }

  return notes;
}

async function createReleaseBranch(octokit, owner, repo, sourceBranch, newBranchName) {
  // Get the latest commit from the source branch
  const { data: ref } = await octokit.rest.git.getRef({
    owner,
    repo,
    ref: `heads/${sourceBranch}`,
  });

  // Create the new branch
  await octokit.rest.git.createRef({
    owner,
    repo,
    ref: `refs/heads/${newBranchName}`,
    sha: ref.object.sha,
  });
}

async function createDraftRelease(octokit, owner, repo, tag, name, body) {
  try {
    const { data: release } = await octokit.rest.repos.createRelease({
      owner,
      repo,
      tag_name: tag,
      name: name,
      body: body,
      draft: true,
      prerelease: false,
    });
    return release;
  } catch (error) {
    console.warn(`Could not create draft release: ${error.message}`);
    throw error;
  }
}

async function addCommentToPR(octokit, owner, repo, prNumber, releaseUrl, releaseTag) {
  try {
    const commentBody = `## 🚀 Draft Release Created

A draft release has been created for this PR:

**Release:** [${releaseTag}](${releaseUrl})

The release is currently in draft status and can be reviewed and published when ready.

---
*This comment was automatically added by the Release PR Creator*`;

    await octokit.rest.issues.createComment({
      owner,
      repo,
      issue_number: prNumber,
      body: commentBody,
    });
  } catch (error) {
    console.warn(`Could not add comment to PR #${prNumber}: ${error.message}`);
    // Don't throw error - comment is not critical
  }
}

// Export functions for testing
module.exports = {
  run,
  getCommitsBetweenBranches,
  getAssociatedPRs,
  generateReleaseNotes,
  generateFallbackReleaseNotes,
  createReleaseBranch,
  createDraftRelease,
  addCommentToPR,
};

// Only run the action if not in test environment
if (process.env.NODE_ENV !== 'test') {
  run();
}

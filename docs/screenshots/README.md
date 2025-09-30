# Screenshots Documentation

This directory contains screenshots for the AI Release PR Creator documentation.

## Required Screenshots

### 1. PR Description Screenshot (`pr-description.png`)

**What to capture:**

- A complete pull request page showing the generated PR description
- Should include:
  - PR title (e.g., "Release 2024-01-15T14-30-22-123Z")
  - Release notes section with AI-generated content
  - Changes section with commit and PR lists
  - Applied labels (e.g., "release", "automated")
  - PR metadata (base branch, head branch, etc.)

**How to capture:**

1. Run the action against a test repository
2. Navigate to the created PR on GitHub
3. Take a full-page screenshot of the PR description
4. Ensure the screenshot shows the complete description without scrolling

### 2. Draft Release Comment Screenshot (`draft-release-comment.png`)

**What to capture:**

- The PR comments section showing the automatic comment
- Should include:
  - The "🚀 Draft Release Created" header
  - The release link (clickable)
  - The explanatory text about draft status
  - The "This comment was automatically added" footer

**How to capture:**

1. After the action creates the draft release and comment
2. Navigate to the PR's "Conversation" tab
3. Scroll to the bottom to find the automatic comment
4. Take a screenshot of the comment with the release link

## Screenshot Guidelines

- **Resolution**: Use high-resolution screenshots (at least 1920px wide)
- **Format**: PNG format for best quality
- **Browser**: Use Chrome or Firefox for consistent rendering
- **Theme**: Use GitHub's default light theme
- **Privacy**: Ensure no sensitive information is visible in screenshots

## Updating Screenshots

When the action's output format changes, update these screenshots to reflect the current behavior.

## File Naming

- `pr-description.png` - Main PR description screenshot
- `draft-release-comment.png` - Draft release comment screenshot

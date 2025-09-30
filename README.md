# AI Release PR Creator

A GitHub Action that automatically creates release branch PRs with AI-generated release notes using Google Gemini. This action is designed to be run manually and helps streamline the release process by creating a PR from your develop branch to your production branch with comprehensive release notes.

**Developed by [CMRD Consulting](https://cmrd.dev)**

## Features

- 🚀 **Automatic PR Creation**: Creates a release PR from develop to production branch
- 🤖 **AI-Generated Release Notes**: Uses AI to create professional release notes from commits and PRs
- 🏷️ **Customizable Labels**: Apply custom labels to the release PR
- 📅 **Timestamped Naming**: Uses ISO timestamps for consistent naming
- 🏷️ **Automatic Tagging**: Creates a git tag for the release
- 📊 **Comprehensive Data**: Collects all commits and associated PRs between branches

## Usage

### Basic Usage

```yaml
name: Create Release PR
on:
  workflow_dispatch:
    inputs:
      production_branch:
        description: 'Production branch name'
        required: true
        default: 'main'
      develop_branch:
        description: 'Develop branch name'
        required: true
        default: 'develop'

jobs:
  create-release-pr:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Create Release PR
        uses: CMRD-Consulting/action-ai-release-pr@v1
        with:
          production_branch: ${{ github.event.inputs.production_branch }}
          develop_branch: ${{ github.event.inputs.develop_branch }}
          labels: 'release,automated'
          gemini_api_key: ${{ secrets.GEMINI_API_KEY }}
          github_token: ${{ secrets.GITHUB_TOKEN }}
```

### Advanced Usage

```yaml
name: Create Release PR
on:
  workflow_dispatch:
    inputs:
      production_branch:
        description: 'Production branch name'
        required: true
        default: 'main'
      develop_branch:
        description: 'Develop branch name'
        required: true
        default: 'develop'
      labels:
        description: 'Labels to apply (comma-separated)'
        required: false
        default: 'release,automated'

jobs:
  create-release-pr:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Create Release PR
        uses: CMRD-Consulting/action-ai-release-pr@v1
        with:
          production_branch: ${{ github.event.inputs.production_branch }}
          develop_branch: ${{ github.event.inputs.develop_branch }}
          labels: ${{ github.event.inputs.labels }}
          gemini_api_key: ${{ secrets.GEMINI_API_KEY }}
          gemini_api_url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'
          github_token: ${{ secrets.GITHUB_TOKEN }}
```

## Inputs

| Input | Description | Required | Default |
|-------|-------------|----------|---------|
| `labels` | Comma-separated list of labels to apply to the PR | No | `release` |
| `production_branch` | The production branch name (e.g., main, master) | Yes | - |
| `develop_branch` | The develop branch name (e.g., develop, dev) | Yes | - |
| `gemini_api_key` | Google Gemini API key for generating release notes | Yes | - |
| `gemini_api_url` | Gemini API endpoint URL | No | `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent` |
| `github_token` | GitHub token for API access | Yes | - |

## Outputs

| Output | Description |
|--------|-------------|
| `pr_number` | The number of the created PR |
| `pr_url` | The URL of the created PR |
| `release_branch` | The name of the created release branch |
| `release_tag` | The name of the created git tag |
| `release_notes` | The generated release notes |

## AI Integration

This action uses Google Gemini API for generating release notes. Gemini offers excellent performance and a generous free tier.

### Setting up Gemini API Key

1. Go to [Google AI Studio](https://ai.google.dev/)
2. Create a new API key
3. Add it as a repository secret named `GEMINI_API_KEY`

## How It Works

1. **Branch Comparison**: The action compares the production and develop branches to find all commits between them
2. **PR Association**: It identifies pull requests associated with the commits using commit message patterns
3. **Gemini Processing**: Sends commit and PR data to Gemini API to generate professional release notes
4. **Branch Creation**: Creates a new release branch from the develop branch
5. **PR Creation**: Creates a pull request from the release branch to the production branch
6. **Labeling**: Applies specified labels to the PR
7. **Tagging**: Creates a git tag for the release

## Release Notes Format

The Gemini-generated release notes include:

- **Grouped Changes**: Related changes are grouped logically
- **User-Friendly Language**: Clear, non-technical descriptions
- **Feature Highlights**: Major features and improvements are highlighted
- **Bug Fixes**: Bug fixes and other improvements are listed
- **Concise Format**: Keeps under 500 words for readability

## Fallback Behavior

If Gemini generation fails, the action falls back to generating basic release notes that include:

- List of associated pull requests
- List of recent commits
- Basic formatting and organization

## Requirements

- Node.js 20+
- GitHub repository with develop and production branches
- Valid GitHub token with appropriate permissions
- Gemini API key

## Permissions

The GitHub token needs the following permissions:

- `contents: read` - To read repository contents
- `pull-requests: write` - To create pull requests
- `issues: write` - To add labels
- `metadata: read` - To read repository metadata

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

If you encounter any issues or have questions, please:

1. Check the [Issues](https://github.com/your-username/release-pr-creator/issues) page
2. Create a new issue with detailed information
3. Include relevant logs and configuration details

## Changelog

### v1.0.0
- Initial release
- Basic PR creation functionality
- AI-powered release notes generation
- Customizable labels and branch configuration
- Automatic tagging support

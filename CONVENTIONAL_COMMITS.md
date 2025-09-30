# Conventional Commits

This project enforces conventional commit messages to maintain a clean and consistent Git history.

## What are Conventional Commits?

Conventional commits follow a specific format that makes it easy to understand what changes were made:

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

## Commit Types

- **feat**: A new feature
- **fix**: A bug fix
- **docs**: Documentation only changes
- **style**: Changes that do not affect the meaning of the code (white-space, formatting, missing semi-colons, etc)
- **refactor**: A code change that neither fixes a bug nor adds a feature
- **perf**: A code change that improves performance
- **test**: Adding missing tests or correcting existing tests
- **build**: Changes that affect the build system or external dependencies
- **ci**: Changes to our CI configuration files and scripts
- **chore**: Other changes that don't modify src or test files
- **revert**: Reverts a previous commit

## Examples

```bash
# With subject (recommended)
feat: add user authentication
fix: resolve memory leak in data processing
docs: update API documentation
style: format code with prettier
refactor: extract common utility functions
perf: optimize database queries
test: add unit tests for user service
build: update webpack configuration
ci: add automated testing workflow
chore: update dependencies

# Without subject (also allowed)
feat:
fix:
docs:
style:
refactor:
perf:
test:
build:
ci:
chore:
```

## Using Commitizen

Instead of writing commit messages manually, use the interactive commit tool:

```bash
npm run commit
```

This will guide you through creating a properly formatted conventional commit.

## Git Hooks

This project uses Husky to enforce commit standards:

- **Pre-commit**: Runs ESLint and Prettier on staged files
- **Commit-msg**: Validates commit message format using commitlint

## Manual Commit Format

If you prefer to write commits manually, follow this format:

```
type(scope): description

Body explaining the change in detail.

Footer with breaking changes or issue references.
```

### Rules

- Use lowercase for type and scope
- Use sentence case for description (when provided)
- No period at the end of description
- Keep header under 100 characters
- Use imperative mood ("add feature" not "added feature")
- Subject is optional - you can commit with just the type (e.g., `feat:`)

## Breaking Changes

For breaking changes, add `!` after the type and scope:

```
feat!: remove deprecated API endpoint
```

Or include `BREAKING CHANGE:` in the footer:

```
feat: update API response format

BREAKING CHANGE: The API now returns data in a different structure
```

## Scope Examples

- `feat(auth): add OAuth integration`
- `fix(api): resolve timeout issues`
- `docs(readme): update installation instructions`
- `test(utils): add coverage for helper functions`

## Benefits

- **Automated changelog generation**
- **Clear commit history**
- **Easy to understand changes**
- **Consistent formatting**
- **Better collaboration**

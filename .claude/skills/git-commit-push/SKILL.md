---
name: git-commit-push
description: Automate git workflow by staging all changes, creating a commit with a message, and pushing to the remote branch. Use this skill whenever the user asks to "git add commit and push", "commit and push changes", "save changes to git", "push my work", or similar. The skill will stage all modifications, create a descriptive commit message, and push to the current branch.
compatibility: Requires git to be installed and the repository to have a configured remote origin
---

# Git Add, Commit, and Push

## Overview

This skill automates the complete git workflow:
- **Stage changes**: `git add .` to include all modified and new files
- **Create commit**: Generate a descriptive commit message
- **Push to remote**: `git push origin <branch>` to sync with GitHub

Perfect for quickly saving your work without manually running three separate git commands.

## When to Use This Skill

Trigger this skill when you want to:
- Commit and push all changes in one command
- Save work to GitHub without typing git commands
- Quickly sync local changes with remote branch
- Wrap up a task and push to your feature branch

**Sample trigger phrases:**
- "git add commit and push"
- "commit and push changes"
- "save my changes to git"
- "push my work"
- "add commit push"
- "git save"
- "sync with github"

## Workflow

### Pre-Commit Validation

1. **Check git status:**
   - Verify repository is initialized
   - Confirm a remote `origin` is configured
   - Display current branch name
   - Show list of modified/untracked files

2. **Ask for confirmation:**
   ```
   Current branch: develop-ui
   Files to commit: 5 modified, 2 new files
   
   Commit message: "chore: update configuration and add documentation"
   
   ✓ Proceed with git add, commit, and push?
   ```

### Commit Message Generation

Generate intelligent commit messages based on detected changes:

**Commit message prefixes:**
- `feat:` — New features or functionality
- `fix:` — Bug fixes
- `docs:` — Documentation updates
- `chore:` — Configuration, build, dependencies
- `refactor:` — Code restructuring
- `style:` — Formatting, linting
- `test:` — Test additions/modifications
- `perf:` — Performance improvements

**Example messages:**
- "feat: add git-commit-push skill for automated git workflow"
- "fix: resolve TypeScript compilation errors"
- "docs: update README with setup instructions"
- "chore: update package.json dependencies"

### Execution Steps

1. **Stage all changes:**
   ```bash
   git add .
   ```
   - Includes all modified files
   - Includes new untracked files
   - Excludes files listed in .gitignore

2. **Create commit:**
   ```bash
   git commit -m "<generated-message>"
   ```
   - Uses intelligently generated commit message
   - Option to customize message before committing

3. **Push to remote:**
   ```bash
   git push origin <current-branch>
   ```
   - Pushes to tracking branch
   - Creates branch on remote if it doesn't exist

### Post-Push Status

Display confirmation:
```
✅ Changes Committed and Pushed

Branch: develop-ui
Commit: a1b2c3d4 - feat: add git-commit-push skill
Files changed: 5 modified, 2 new files
Insertions: 247
Deletions: 18

Remote status: develop-ui → origin/develop-ui (up to date)

🔗 View on GitHub:
https://github.com/kargo157/wings/commit/a1b2c3d4
```

## Commit Message Format

### Message Structure
```
<type>(<scope>): <subject>

<body>

<footer>
```

**Example:**
```
feat(ui): add git-commit-push skill

- Implements automated git workflow
- Generates intelligent commit messages
- Provides status confirmation

Closes #42
```

### Types Explained

| Type | When to Use | Example |
|------|-------------|---------|
| `feat` | New feature or functionality | Adding a new React component |
| `fix` | Bug fix | Resolving a data parsing issue |
| `docs` | Documentation changes | Updating README or guides |
| `style` | Code style (no logic change) | Fixing eslint warnings |
| `refactor` | Code restructuring | Extracting to utility function |
| `perf` | Performance improvement | Optimizing render performance |
| `test` | Adding/modifying tests | New component test coverage |
| `chore` | Build, deps, config | Updating package.json |
| `ci` | CI/CD changes | GitHub Actions workflow |

## Error Handling

### Port Conflicts
If you have uncommitted changes from unfinished work:
```
⚠️  Warning: Uncommitted changes detected in:
  - src/components/MyComponent.tsx (unstaged)
  - docs/NOTES.md (untracked)

Do you want to:
A) Stage and commit all changes
B) Review changes first
C) Cancel and resolve manually
```

### Remote Connection Issues
```
❌ Failed to push to remote

Error: fatal: 'origin' does not appear to be a 'git' repository

Fix:
1. Verify remote is configured: git remote -v
2. Add remote if missing: git remote add origin <url>
3. Try push again
```

### Merge Conflicts
```
❌ Push rejected — your branch is behind origin

Your branch: develop-ui (3 commits ahead)
Remote branch: develop-ui (5 commits ahead)

Fix:
1. Pull latest: git pull origin develop-ui
2. Resolve conflicts manually
3. Retry push
```

## Configuration

### Customize Commit Message

The skill will:
1. Detect file changes (additions, modifications, deletions)
2. Generate type (feat, fix, docs, chore, etc.)
3. Create descriptive subject line
4. Show message before committing

**You can:**
- Approve the generated message
- Edit the message before committing
- Provide a custom message

### Skip Staging

If you want to commit only specific files:
```
git add <specific-file>
git commit -m "message"
git push origin <branch>
```

This skill always stages ALL changes. Use git manually if you need selective staging.

## Success Criteria

✅ All modified files staged with `git add .`
✅ Commit created with descriptive message
✅ Changes pushed to remote branch
✅ Confirmation message shows commit SHA and stats
✅ GitHub URL provided for easy viewing

## Related Skills

- `/git-status` — Check current git status
- `/git-log` — View commit history
- `/git-pull` — Fetch and merge remote changes
- `/git-revert` — Undo last commit

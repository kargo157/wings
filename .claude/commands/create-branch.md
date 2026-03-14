# Create New Branch

Creates a new feature branch from main with the latest changes.

## Steps

1. Checkout to main: `git checkout main`
2. Pull latest changes: `git pull origin main`
3. Ask user for branch name (if not provided in $ARGUMENTS)
4. Create and checkout to new branch: `git checkout -b <branch-name>`

## Example

User types: `/create-branch` → asks for branch name → creates branch

User types: `/create-branch feature/new-feature` → skips asking, creates branch directly

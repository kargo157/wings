---
name: git-branch
description: Show the current branch name in both wings and wings-api repos. Displays branch names cleanly without verbose output.
---

# Git Branch

Show the current branch name in both WINGS UI and WINGS API repositories.

## What This Does

When invoked, displays only the current branch name for each repo in a simple, clean format:

```
WINGS UI: main
WINGS API: develop-ui
```

## When to Use

Use this skill when you want a quick check of which branch you're currently on in both repos.

**Trigger phrases:**
- "git branch"
- "what branch am I on?"
- "show current branches"
- "which branch?"

## Implementation

The skill runs:
1. From the wings directory: `git rev-parse --abbrev-ref HEAD`
2. From the wings-api directory: `git rev-parse --abbrev-ref HEAD`
3. Displays results side-by-side with repo labels

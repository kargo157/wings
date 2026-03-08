---
trigger: always_on
---

# Create New Branch
**Description**: Safely prepares a new feature branch from the latest remote main.

**Steps**:
1. Run terminal command: `git checkout main`
2. Run terminal command: `git fetch origin`
3. Run terminal command: `git reset --hard origin/main`
4. Ask the user: "What branch name should I create for this feature?"
5. Wait for the user's response.
6. Run terminal command: `git checkout -b <user_response>`
7. Run terminal command: `git status`
8. Confirm to the user that the workspace is ready.
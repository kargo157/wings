Playwright E2E scaffolding

This folder contains notes and scaffolding for adding Playwright-based end-to-end tests.

Quick start:

1. Install Playwright in the repo:

```bash
npm i -D @playwright/test
npx playwright install --with-deps
```

2. Add a script to `package.json`:

```json
"test:e2e": "playwright test"
```

3. Create tests under `e2e/tests/` and run `npm run test:e2e`.

This README is a scaffold only — install Playwright when you're ready to run E2E tests in CI.

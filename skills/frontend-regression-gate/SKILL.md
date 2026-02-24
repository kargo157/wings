---
name: frontend-regression-gate
description: Frontend regression and release-readiness workflow for responsive UI changes in React/MUI apps. Use when implementing or reviewing frontend updates that can affect build stability, component behavior, responsive layouts, navigation, forms, or critical user journeys.
---

# Frontend Regression Gate

Execute this skill after meaningful frontend edits and before handing work back.

## Workflow

1. Capture or compare baseline diagnostics.
- Run `scripts/run_frontend_gate.sh --update-baseline` once before starting large refactors.
- Run `scripts/run_frontend_gate.sh` after edits to detect new lint/build regressions versus baseline.
- Treat any new diagnostics or status changes as a failure.

2. Run responsive regression checks across key widths.
- Validate screens at `360x800`, `390x844`, `768x1024`, `1024x768`, `1440x900`.
- Check for horizontal overflow, clipped controls, overlapping layers, and inaccessible actions.

3. Validate critical journeys.
- Navigation open/close behavior and route transitions.
- List pages load with stable empty/loading/error states.
- Add/Edit/Delete modal or form flows for touched modules.
- Touch targets remain usable on mobile (`>=44px` expected).

4. Validate DataGrid and table fallbacks.
- Ensure mobile shows card/stacked representation or safe horizontal handling.
- Confirm action buttons remain visible and operable at small widths.
- Confirm no column configuration crashes when data is missing.

5. Summarize risk and verdict.
- Output: `PASS`, `PASS WITH RISKS`, or `FAIL`.
- Include findings with file path, reproduction steps, and severity.
- List exact commands executed and their outcome.

## Reporting Format

Use this structure:

```md
QA Verdict: PASS | PASS WITH RISKS | FAIL

Automated Gates
- npm run lint: PASS/FAIL
- npm run build: PASS/FAIL

Responsive Matrix
- 360x800: PASS/FAIL (notes)
- 390x844: PASS/FAIL (notes)
- 768x1024: PASS/FAIL (notes)
- 1024x768: PASS/FAIL (notes)
- 1440x900: PASS/FAIL (notes)

Critical Journeys
- Journey name: PASS/FAIL (notes)

Findings
- [Severity] file:line - issue summary + impact + repro

Residual Risks
- Any untested paths or environment limits
```

## Bundled Script

Use `scripts/run_frontend_gate.sh` for baseline-aware lint/build regression checks. Extend only when the project adds test runners.

# Wings Mobile SaaS Regression Test Plan

## Objective
Prevent build and UI regressions while converting Wings into a mobile-first SaaS experience.

## Quality Gates (Required)
1. Baseline is captured once with `skills/frontend-regression-gate/scripts/run_frontend_gate.sh --update-baseline`.
2. Post-change gate has no new lint/build diagnostics with `skills/frontend-regression-gate/scripts/run_frontend_gate.sh`.
3. Manual responsive sweep passes for target breakpoints.
4. Critical user journeys pass for all touched modules.

## Target Breakpoints
- Mobile Small: 360x800
- Mobile Large: 390x844
- Tablet: 768x1024
- Small Laptop: 1024x768
- Desktop: 1440x900

## Core Non-Regression Checks
1. No horizontal scroll on page body.
2. Primary actions are visible without precision scrolling.
3. Navigation remains reachable and consistent.
4. Forms are usable with touch input and validation works.
5. List/detail screens preserve loading, empty, and error states.
6. Data-heavy components keep actions accessible on mobile.

## Critical Journeys
1. Open app -> navigate to each primary module -> return home.
2. Create, edit, and delete flow for each modified entity.
3. Open modal/drawer flows on mobile and close reliably.
4. Run route transitions with slow network simulation where possible.

## Exit Criteria
- Block release on any `FAIL` in quality gates.
- Allow `PASS WITH RISKS` only with explicit documented follow-up.

## Execution Notes
- Use `skills/frontend-regression-gate/scripts/run_frontend_gate.sh` for baseline automation.
- Attach findings with path, severity, and reproduction details.

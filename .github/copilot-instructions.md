<!-- .github/copilot-instructions.md - guidance for AI coding agents working on the WINGS app -->
# Quick context (what this repo is)
- Tech stack: React + TypeScript + Vite (see `package.json`).
- UI library: MUI v7 + MUI X (data-grid & date-pickers). Date handling uses `date-fns`.
- Routing: `react-router-dom` with routes mounted in `src/App.tsx`.
- No backend integration in this repo: sample/mock data lives in `src/mock/*.ts` and is the primary data source for components.

# Big-picture architecture (short)
- Single-page React app bootstrapped by Vite (`src/main.tsx`). `App.tsx` composes the `LocalizationProvider` and main `Routes`.
- Features are organized by domain under `src/components/{user,shop,poultry,shopOrders}` with a standard pattern: `List`, `Form`, `Add`, `Edit`, `Delete` components for each domain.
- Shared types live in `src/types/*` (e.g. `src/types/shop.ts`, `src/types/order.ts`, `src/types/poultry.ts`). Use them when creating or modifying components.

# Developer workflows (essential commands)
- Start dev server (HMR): npm run dev  (runs `vite`).
- Build: npm run build (runs `tsc -b && vite build`). Note: repo uses strict TypeScript (`tsconfig.json`) and build runs `tsc -b` before Vite build.
- Preview production build: npm run preview
- Lint: npm run lint (eslint configured in repo root: `eslint.config.js`).

# Project-specific patterns & conventions (do not invent)
- Component layout: domain folders contain small, focused components. Example: `src/components/shop/ShopList.tsx` and `src/components/shop/AddShop.tsx`.
- Forms: There's a shared pattern where `*Form.tsx` implements the reusable form, and `Add*`/`Edit*` wrap the form and handle create/update flows. See `src/components/poultry/PoultryForm.tsx` and `src/components/poultry/AddPoultry.tsx`.
- Mock data: Feature UIs should read/mock from `src/mock/*.ts`. When adding examples or tests, prefer using these mocks rather than inventing network layers.
- Types: Use types from `src/types` (strict TS enabled). Example: `src/mock/ShopMock.ts` imports `Shop` from `src/types/shop`.
- Routing: Add new pages by editing `src/pages/*` and registering the route in `src/App.tsx`.
- Styling: global styles in `src/index.css` and `src/App.css`. Components use MUI sx props—follow that pattern.

# Integration & dependencies
- Primary external libs to be aware of:
  - @mui/material, @mui/icons-material, @mui/x-data-grid, @mui/x-date-pickers
  - react-router-dom for navigation (routes in `src/App.tsx`)
  - date-fns for date adapter in `src/App.tsx`
- There is currently no remote API integration in this repo. Introduce network layers only if required; keep mocked sources in `src/mock` for UI work.

# Helpful file pointers (examples to inspect)
- Entry point: `src/main.tsx`
- App composition and routes: `src/App.tsx`
- Top navigation: `src/components/AppBar.tsx` (uses react-router Link + MUI)
- Mock data: `src/mock/*.ts` (userMock.ts, ShopMock.ts, PoultryMock.ts, ShopOrdersMock.ts)
- Types: `src/types/*.ts` (models used across components)
- Domain components: `src/components/{user,shop,poultry,shopOrders}` — follow the Add/Edit/List/Delete pattern.

# What an AI should do (concrete steps)
1. When modifying UI, run `npm run dev` locally to verify hot-reload and visual changes.
2. Prefer editing or adding domain components under `src/components/<domain>` and types under `src/types`.
3. If you need sample data, reuse `src/mock/*` rather than inventing new fixtures.
4. For date UI, use `@mui/x-date-pickers` and the `LocalizationProvider` pattern already present in `src/App.tsx`.
5. Keep TypeScript types strict. Use existing types; add new ones in `src/types` and update mocks accordingly.

# Do not assume
- No auth or backend exists here: avoid adding production API calls without coordinating (tests and mocks must be added).
- Do not change build scripts unless necessary; `npm run build` relies on `tsc -b`.

# If you are unsure / need more context
- Inspect `src/mock` and `src/types` first to understand expected shapes.
- Check `package.json` scripts and `tsconfig.json` for build/lint expectations.

---
If anything is missing or you want me to expand a specific section (e.g., patterns for forms, recommended test harness, or example PR description), tell me which area to expand.

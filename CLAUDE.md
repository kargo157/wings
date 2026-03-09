# WINGS Frontend — Claude Onboarding Guide

## What This Project Is

**WINGS** is a poultry logistics management SPA built with React 19 + TypeScript.
It is the frontend UI for managing poultry farms, shop orders, deliveries, collections, and expenses.
It talks exclusively to the **wings-api** backend (Express/PostgreSQL).

- **Production UI:** `https://wings.yellanti.in` (or similar)
- **Production API:** `https://wings-api.yellanti.in`
- **Local dev:** `http://localhost:5173` (UI) → `http://localhost:3000` (API)

---

## Tech Stack

| Layer | Tool | Version |
|---|---|---|
| Framework | React | 19 |
| Language | TypeScript | 5.x |
| Build | Vite | 7.x |
| UI Library | MUI (Material-UI) | 7.x |
| Data Fetching | React Query (TanStack) | v5 |
| API Client | Auto-generated via Orval | latest |
| Routing | React Router | v7 |
| Date Utils | date-fns | v4 |
| Linting | ESLint 9 + TypeScript ESLint | latest |

---

## Local Setup

```bash
# Install dependencies
npm install

# Copy env and set API URL
cp .env.example .env
# .env already points to http://localhost:3000 for local dev

# Start dev server
npm run dev
# → http://localhost:5173
```

> The wings-api backend must be running on port 3000 for data to load.

---

## Environment Variables

| Variable | Dev Value | Production Value |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3000` | `https://wings-api.yellanti.in` |

Only one env var. It controls which backend the Axios client targets.
Defined in `src/lib/api-client.ts` as `import.meta.env.VITE_API_URL`.

---

## NPM Scripts — What Each Does

### Development

| Script | Command | When to Use |
|---|---|---|
| `npm run dev` | `vite` | Start local dev server with HMR. Use this daily. |
| `npm run preview` | `vite preview` | Preview the production build locally before deploying. |

### Build & Quality

| Script | Command | When to Use |
|---|---|---|
| `npm run build` | `tsc -b && vite build` | Compile TypeScript + bundle for production. Run before deployment. |
| `npm run lint` | `eslint .` | Check all JS/TS files for style and type issues. Run before committing. |

### API Client Generation

| Script | Command | When to Use |
|---|---|---|
| `npm run generate:api` | `orval --config ./orval.config.ts` | Regenerate TypeScript API clients from the OpenAPI spec. Run whenever `src/api/docs/openapi.yaml` changes. |

---

## Project Structure

```
wings/
├── src/
│   ├── api/
│   │   ├── docs/
│   │   │   └── openapi.yaml          # OpenAPI spec (source of truth for API types)
│   │   └── generated/                # AUTO-GENERATED — do not edit manually
│   │       ├── collections/          # Generated hooks for /api/collections
│   │       ├── deliveries/
│   │       ├── delivery-expenses/
│   │       ├── delivery-routes/
│   │       ├── orders/
│   │       ├── poultry-farms/
│   │       ├── poultry-orders/
│   │       ├── poultry-stats/
│   │       ├── shops/
│   │       ├── users/
│   │       ├── vehicles/
│   │       └── models/               # All TypeScript types/interfaces
│   ├── components/
│   │   ├── AppBar.tsx                # Top nav + mobile bottom nav
│   │   ├── collections/
│   │   ├── deliveries/
│   │   ├── deliveryExpenses/
│   │   ├── deliveryRoutes/
│   │   ├── poultryFarms/
│   │   ├── poultryorders/
│   │   ├── shopOrders/
│   │   ├── shops/
│   │   ├── users/
│   │   └── vehicles/
│   ├── context/
│   │   └── ColorModeContext.tsx      # Light/dark theme toggle (MUI)
│   ├── lib/
│   │   ├── api-client.ts             # Axios instance + error interceptors
│   │   └── query-client.ts           # React Query config (stale time, retries)
│   ├── pages/                        # One file per route — thin wrappers
│   │   ├── Collections.tsx
│   │   ├── Delivery.tsx
│   │   ├── DeliveryExpenses.tsx
│   │   ├── DeliveryRoutes.tsx
│   │   ├── Poultry.tsx
│   │   ├── PoultryOrders.tsx
│   │   ├── PoultryStats.tsx
│   │   ├── ShopOrders.tsx
│   │   ├── Shops.tsx
│   │   ├── Users.tsx
│   │   └── Vehicles.tsx
│   ├── App.tsx                       # Route definitions
│   └── main.tsx                      # Entry point (QueryClient, Router, App)
├── .env                              # Local env (git-ignored)
├── .env.example                      # Template for env setup
├── .env.production                   # Production env (points to real API)
├── orval.config.ts                   # API generation config
├── vite.config.ts                    # Vite build config
├── tsconfig.json                     # TypeScript config (strict mode)
└── eslint.config.js                  # ESLint rules
```

---

## Routes

| Path | Page | Description |
|---|---|---|
| `/` | → redirects | Redirects to `/shoporders` |
| `/shoporders` | ShopOrders | **Default landing page.** Manage shop delivery orders |
| `/poultryorders` | PoultryOrders | Manage poultry farm purchase orders |
| `/poultry-stats` | PoultryStats | Stats dashboard (birds, weight, revenue, margin) |
| `/delivery-routes` | DeliveryRoutes | Assign shop orders to vehicle routes |
| `/delivery` | Delivery | Track daily deliveries by vehicle |
| `/collections` | Collections | Payment collection tracking per shop |
| `/delivery-expenses` | DeliveryExpenses | Track driver expenses (fuel, meals, fines) |
| `/users` | Users | User management (admins, managers, drivers) |
| `/shops` | Shops | Shop/customer management |
| `/poultry` | Poultry | Poultry farm management |
| `/vehicles` | Vehicles | Vehicle fleet management |

---

## How the API Client Works

1. The backend publishes an OpenAPI spec at `wings-api/openapi.yaml`
2. Copy the updated spec to `src/api/docs/openapi.yaml`
3. Run `npm run generate:api`
4. Orval reads the spec and generates:
   - React Query hooks (`useGetApiUsers`, `usePostApiUsers`, etc.) in `src/api/generated/`
   - TypeScript types/interfaces in `src/api/generated/models/`
5. Use the generated hooks directly in components — no manual fetch code needed

**Never edit files in `src/api/generated/` — they are overwritten on every generation.**

---

## Adding a New Feature (Typical Workflow)

1. Backend adds a new endpoint and updates `openapi.yaml`
2. Copy updated spec → `src/api/docs/openapi.yaml`
3. Run `npm run generate:api` to regenerate hooks
4. Create a new page in `src/pages/MyFeature.tsx`
5. Create components in `src/components/myFeature/`
6. Add a lazy import and route in `src/App.tsx`
7. Add navigation entry in `src/components/AppBar.tsx`

---

## Code Style Rules (ESLint)

- Single quotes, semicolons required
- `const` always, no `var`
- Strict equality `===` only
- Arrow functions in concise form
- No unused variables or imports (TypeScript strict)
- No `console.log()` — only `console.warn()` / `console.error()`
- Generated files (`src/api/generated/`) are excluded from linting

---

## Common Tasks

```bash
# Run dev server
npm run dev

# Regenerate API client after backend spec changes
npm run generate:api

# Check for type/lint errors before committing
npm run lint
npm run build

# Preview production build locally
npm run build && npm run preview
```

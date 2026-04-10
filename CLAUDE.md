# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## WINGS Frontend — Claude Onboarding Guide

## What This Project Is

**WINGS** is a poultry logistics management SPA built with React 19 + TypeScript.
It is the frontend UI for managing poultry farms, shop orders, deliveries, collections, expenses, and **rates management**.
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

```text
wings/
├── src/
│   ├── api/
│   │   ├── docs/
│   │   │   └── openapi.yaml          # OpenAPI spec v1.3.0 (source of truth for API types)
│   │   └── generated/                # AUTO-GENERATED — do not edit manually
│   │       ├── collections/          # Generated hooks for /api/collections
│   │       ├── deliveries/
│   │       ├── delivery-expenses/
│   │       ├── orders/
│   │       ├── poultry-farms/
│   │       ├── poultry-orders/
│   │       ├── poultry-stats/
│   │       ├── rates/
│   │       ├── shops/
│   │       ├── users/
│   │       ├── vehicles/
│   │       └── models/               # All TypeScript types/interfaces
│   ├── components/
│   │   ├── AppBar.tsx                # Top nav + mobile bottom nav (no Delivery Routes entry)
│   │   ├── ErrorBoundary.tsx
│   │   ├── collections/
│   │   │   ├── CollectionDetails.tsx # Data-fetching wrapper
│   │   │   ├── CollectionList.tsx    # Shop-grouped list with payment history
│   │   │   └── CollectionForm.tsx    # Record/edit payment dialog (Shop or Driver source)
│   │   ├── deliveries/
│   │   ├── deliveryExpenses/
│   │   ├── henTypes/
│   │   ├── poultryFarms/
│   │   ├── poultryorders/
│   │   ├── rates/
│   │   │   ├── RateList.tsx          # DataGrid with dynamic hen type columns
│   │   │   ├── AddRate.tsx           # Form with pre-populated hen types
│   │   │   ├── EditRate.tsx          # Edit existing rate
│   │   │   └── DeleteRate.tsx        # Delete confirmation
│   │   ├── shopOrders/
│   │   │   └── ShopOrdersList.tsx    # Zone → City → State filter + bulk assign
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
│   │   ├── HenTypes.tsx
│   │   ├── Poultry.tsx
│   │   ├── PoultryOrders.tsx
│   │   ├── PoultryStats.tsx
│   │   ├── Rates.tsx                 # Rates management page
│   │   ├── ShopOrders.tsx
│   │   ├── Shops.tsx
│   │   ├── Users.tsx
│   │   └── Vehicles.tsx
│   ├── App.tsx                       # Route definitions (no /delivery-routes)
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
| `/shoporders` | ShopOrders | **Default landing page.** Manage shop delivery orders with Zone → City → State filter |
| `/poultryorders` | PoultryOrders | Manage poultry farm purchase orders |
| `/poultry-stats` | PoultryStats | Stats dashboard (birds, weight, revenue, margin) |
| `/delivery` | Delivery | Track daily deliveries by vehicle |
| `/collections` | Collections | Payment collection tracking per shop |
| `/delivery-expenses` | DeliveryExpenses | Track driver expenses (fuel, meals, fines) |
| `/rates` | Rates | **Rates management** — pricing by hen type |
| `/users` | Users | User management (admins, managers, drivers) |
| `/shops` | Shops | Shop/customer management |
| `/poultry` | Poultry | Poultry farm management |
| `/vehicles` | Vehicles | Vehicle fleet management |

> **Note:** The `/delivery-routes` route has been **removed**. The associated page and component files have been deleted from the codebase.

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

## Shop Orders Filter (Zone → City → State)

The `ShopOrdersList.tsx` uses a **3-level hierarchical filter** — Zone is the top level, cascading down to City and then State:

### Filter State
```typescript
const [filterZone, setFilterZone] = useState('');   // top level
const [filterCity, setFilterCity] = useState('');   // mid level (uses shop.city)
const [filterState, setFilterState] = useState(''); // bottom level
```

### Derived Maps (useMemo)
- **`shopMap`**: `shopCode → { state, city, zone }` — built from all shop orders
- **`cityZoneMap`**: `city → zone` — reverse lookup for auto-filling zone when city is selected
- **`availableZones`**: all distinct zones from shopMap
- **`availableCities`**: filtered by selected zone (or all if no zone)
- **`availableStates`**: filtered by selected zone + city

### Cascade Behaviour
- **Zone change**: clears City and State
- **City change**: clears State; auto-fills Zone via `cityZoneMap` reverse lookup
- **State change**: no cascade (bottom of hierarchy)

### Bulk Assign Scope Breadcrumb
```typescript
[filterZone, filterCity, filterState].filter(Boolean).join(' › ')
```
Shown in the bulk-assign confirm dialog so the user knows which orders are in scope.

---

## Collections Feature

### Component Architecture
```
Collections.tsx (page)
  └── CollectionDetails.tsx     # useGetApiCollections(), loading/error states
        └── CollectionList.tsx  # shop-grouped cards, summary stats
              └── CollectionForm.tsx  # create/edit payment dialog
```

### Data Format
`GET /api/collections` returns `{ success, count, summary, data: CollectionOrderView[] }`.
`CollectionDetails.tsx` casts `data` (the axios response body) as `CollectionsPayload` to extract:
- `payload.data` → array of shop collection views
- `payload.summary` → overall totals (totalAmount, totalCollected, totalPending)

### Source Toggle (Shop vs Driver)
- **Shop Directly** (`source: 'Shop'`): Office collects from shop owner. Status auto-set to `Verified`.
- **Driver** (`source: 'Vehicle'`): Driver collects on delivery. Status set to `Collected` (pending office verification). Office verifies via the ✓ Verify button.

### Known Fix (2026-03-20)
The `collectionController.js` previously requested `phoneNumber` and `location` in the Shop `attributes` include — columns that don't exist in the `shops` table. This caused a Postgres error on every Collections page load. Fixed by removing those attributes from the include list.

---

## Rates Feature (Recent Addition)

### Overview
The Rates module manages poultry pricing by hen type. A rate record contains:
- **Date** (unique constraint — prevents duplicate rates for the same date)
- **Base rates**: VENCOB, CTBTA, CPWA (three pricing parameters)
- **Rate Details**: Nested array of hen types with tentative rate & avg weight per hen

### Key Components

**RateList.tsx**
- Displays rates in a MUI DataGrid with **dynamic columns per hen type**
- Each hen type shows tentative rate (₹) and avg weight (kg) inline
- Columns auto-generate based on available hen types in the data

**AddRate.tsx**
- Modal form that **pre-populates all hen types automatically**
- User only needs to fill: base rates + rate/weight for each type
- Uses React Query `usePostApiRates` to create rate record

**EditRate.tsx**
- Similar to AddRate but updates existing rate
- Preserves hen types and allows editing rate/weight values

**DeleteRate.tsx**
- Soft-delete confirmation dialog
- Cascades to rate_details records automatically

### Data Flow
```text
1. Open AddRate modal
   → useEffect initializes rateDetails with all hen types

2. User fills base rates + hen type details
   → Form validation ensures all fields present

3. Submit
   → POST /api/rates with nested rateDetails array
   → Backend validates date uniqueness
   → Returns 201 with created rate

4. RateList re-fetches via React Query cache invalidation
   → Columns auto-generate based on new hen types
   → DataGrid re-renders with new rate data
```

### Implementation Notes
- **Pre-population**: Added `useEffect` in AddRate to watch `open` and `henTypes` state
- **Dynamic columns**: RateList uses `useMemo` to generate columns based on unique hen types
- **Date uniqueness**: Backend checks using `Sequelize.fn('DATE')` to ignore time component
- **Response format**: API returns rate with nested `rateDetails` array containing hen type info

---

## Authentication — Current Status

**Current State:** The application is **not protected by authentication**. All routes are publicly accessible with no login, role enforcement, or API token validation.

### Frontend
- No login page exists
- No auth context or session state management
- No JWT token handling in the API client
- All components assume unrestricted access

### Backend
- No middleware checking auth headers or tokens
- No role-based access control (RBAC) on endpoints
- All routes serve data without user verification

### Before Production
Before deploying to production, implement:
1. **Frontend**: Add login page + auth context (email/password or SSO)
2. **API Client**: Store JWT token, attach to all requests, handle 401 responses
3. **Backend**: Add auth middleware, enforce role checks, return 401/403 on missing/invalid tokens
4. **Session Management**: Implement token refresh logic, logout, session persistence

This is a known gap. See the related backend CLAUDE.md section for coordinated implementation details.

---

## Known Issues & Technical Debt

### Frontend-Specific

**Orphaned Route & Component** (Low Priority)
- Path: `src/pages/DeliveryRoutes.tsx` and `src/components/deliveryRoutes/`
- Status: Component folder and page file exist but are not registered in `App.tsx` and have no navigation entry
- Action: Either remove completely or restore the route if the feature is planned for future use
- Note: The backend API for delivery routes still exists (see backend CLAUDE.md), so the backend infrastructure remains

**Missing Error Recovery in Rates Module** (Medium Priority)
- Issue: RateList does not show a fallback UI if hen types fail to load during form initialization
- Current: AddRate.tsx silently uses empty array if `useGetApiHenTypes` errors
- Fix: Add error state in AddRate modal and show user-friendly message + retry button

**React Query Cache Invalidation Timing** (Low Priority)
- Issue: Some complex features (Shop Orders bulk assign, Collections multi-source) rely on manual cache invalidation
- Current: Invalidation happens after 2-3 seconds via `setQueryData`
- Risk: If user clicks away during invalidation window, stale UI state may persist
- Mitigation: Consider switching to server-driven state where applicable, or consolidate invalidation logic into a custom hook

### Cross-Repo Issues (Frontend ← → Backend)

**Date Handling Inconsistency** (Fixed in Backend 2026-03-20, verify Frontend)
- Issue: Delivery summary dates sometimes anchored to poultry order date instead of shop order date
- Status: Backend fix confirmed (see "Delivery Summary Date Consistency" in backend CLAUDE.md)
- Frontend Action: Verify Collections and Delivery pages display correct dates; add test coverage if lacking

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

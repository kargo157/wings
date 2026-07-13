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
│   │       ├── delivery-routes/      # Generated but no longer used (route removed)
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
│   │   ├── deliveryRoutes/           # Component folder exists but page is not routed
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
│   │   ├── DeliveryRoutes.tsx        # File exists but NOT registered in App.tsx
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

> **Note:** The `/delivery-routes` route has been **removed**. The `DeliveryRoutes.tsx` page file and `deliveryRoutes/` component folder still exist on disk but are not registered in `App.tsx` and have no nav entry.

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

## Vehicle Management Features

### Permit Expiry by State (NEW - April 2026)

The **PermitExpiryByState** component (`src/components/vehicles/PermitExpiryByState.tsx`) manages state-wise permit expiry dates with full CRUD functionality:

**Features:**
- ✅ **Add** permit dates by state (AP, TN, KA, etc.)
- ✅ **Edit** existing permit dates (click edit icon on chip)
- ✅ **Delete** permit entries
- ✅ Visual feedback: Chip color changes when editing
- ✅ Form validation: Date field required for updates
- ✅ Backward compatible: All existing functionality preserved

**Implementation:**
```typescript
// State variables
const [editingState, setEditingState] = useState<string | null>(null);
const [editDate, setEditDate] = useState('');

// Key functions
- handleEditPermitState(state) - Enter edit mode
- handleUpdatePermitState() - Save changes
- handleCancelEdit() - Exit without saving
```

**Data Format:**
```json
{
  "permitByState": {
    "AP": "2026-08-01",
    "TN": "2026-08-20",
    "KA": "2026-07-15"
  }
}
```

**Component Integration:**
- Used in `VehicleForm.tsx` (line 387-390)
- Works in both Create and Edit vehicle modes
- Props: `permitByState` (string | null), `onPermitChange` (callback)

---

### Diesel Refill Management

The **DieselRefillTable** component (`src/components/vehicles/DieselRefillTable.tsx`) tracks fuel costs and mileage metrics:

**Features:**
- Table view with Date, Total Amount Paid (₹), Price/Liter, KM readings
- Add and edit diesel refill entries with dialog forms
- Auto-calculated metrics: Total amount, total liters, KM traveled, average mileage
- Label consistency: "Total Amount Paid (₹)" everywhere (not "Amount (Liters)")

**Data Structure:**
```typescript
{
  date: "2026-02-01T10:00:00Z",
  amount: 4200,           // Total cost in ₹
  amountPerLiter: 95.50,  // Price per liter
  vehicleKM: 45000        // Vehicle odometer reading
}
```

**Calculated Metrics:**
- **Total Liters**: `sum(amount / amountPerLiter)`
- **KM Traveled**: `max(vehicleKM) - min(vehicleKM)`
- **Average Mileage**: `KM Traveled / Total Liters`

---

## Vehicle Compliance Date Display (April 2026)

### Overview
The Vehicles table now displays compliance dates in a clear, scannable format with visual indicators for expiration status.

### Date Format and Colors

All vehicle compliance dates (Insurance Exp, FC Due, Tax Due, Permit Exp, Pollution Due) display:
- **Format**: DD MMM YYYY on first line, remaining days on second line
- **Color coding**:
  - 🔴 **Red**: Expired or overdue (days < 0)
  - 🟡 **Yellow**: Warning zone (1-30 days remaining)
  - ⚪ **Gray**: Safe (> 30 days remaining)

**Example display:**
```text
15 Jun 2026
(47 days)
```

**Expired example:**
```text
09 Apr 2026
(9 days ago)  [in red]
```

### Permit Expiry by State

New table column "Permit Exp by State" shows all state-wise permit expiry dates from `permitByState` JSON field:
- Displays all Indian states with assigned permit dates
- Status icons for quick scanning:
  - 🔴 Red: Expired
  - 🟡 Yellow: < 30 days
  - 🟢 Green: Safe (> 30 days)
- Example:
  ```text
  🟡 AP: 01 Aug 2026
  🟢 TN: 20 Aug 2026
  🟡 KA: 15 Jul 2026
  ```

### Implementation

**New utility**: `src/utils/dateFormatters.ts`
- `getDateDisplayInfo(dateStr)` — Calculates days remaining and formatting
- `getDaysColor(daysRemaining, isExpired)` — Returns MUI color for status
- `formatPermitByStateForDisplay(permitByState)` — Formats state-wise permits with status icons

**Updated components**:
- `VehicleList.tsx` — Desktop (DataGrid) and mobile (Card) views both support new date format
- Both views handle `permitByState` as object or JSON string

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

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).

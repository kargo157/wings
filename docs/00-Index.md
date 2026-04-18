# Documentation Index

## Quick Links

| Section | Purpose |
|---------|---------|
| [01-Getting-Started](01-Getting-Started/) | Prerequisites, local setup, running dev server |
| [02-API-Integration](02-API-Integration/) | Using React Query hooks, API client config, error handling |
| [03-Architecture](03-Architecture/) | Component hierarchy, state flow, routing |
| [04-Frontend-Development](04-Frontend-Development/) | React patterns, state management, styling, forms |
| [05-UI-Components](05-UI-Components/) | MUI components, customization, theming |
| [06-Development-Guide](06-Development-Guide/) | Coding standards, debugging, git workflow |
| [07-Project-Info](07-Project-Info/) | Tech stack, team, changelog, glossary |

## Project Overview

**WINGS** is a poultry logistics management React SPA (Single Page Application) with TypeScript strict mode.

### Architecture at a Glance

```
Browser User
  ↓
  ↓ User Interactions
  ↓
React Components
  ├── Pages (Route components)
  ├── Features (Functional components)
  └── UI (Presentational components)
      ↓
React Query (State Management)
  ├── Query Cache (API data)
  ├── Mutations (POST, PATCH, DELETE)
  └── Context API (UI state)
      ↓
Axios HTTP Client
  ├── Request Interceptors (add auth token)
  ├── Response Interceptors (error handling)
  └── Base Configuration
      ↓
REST API (wings-api backend)
  └── Express.js → Database
```

## Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Framework** | React | 19 |
| **Language** | TypeScript | 5.x |
| **Build** | Vite | 7.x |
| **UI Library** | MUI (Material-UI) | 7.x |
| **HTTP Client** | Axios | 1.13 |
| **State Mgmt** | React Query + Context | TanStack v5 |
| **Routing** | React Router | 7.x |
| **Styling** | MUI sx prop | CSS-in-JS |

## Routes Overview

| Path | Component | Purpose |
|------|-----------|---------|
| `/shoporders` | ShopOrders | **Landing page** - Manage customer orders |
| `/poultryorders` | PoultryOrders | Manage farm supply orders |
| `/delivery` | Delivery | Track deliveries by vehicle |
| `/collections` | Collections | Payment collection tracking |
| `/delivery-expenses` | DeliveryExpenses | Track driver expenses |
| `/poultry-stats` | PoultryStats | Dashboard with statistics |
| `/rates` | Rates | Pricing management by hen type |
| `/users` | Users | User account management |
| `/shops` | Shops | Customer shop management |
| `/poultry` | Poultry | Poultry farm management |
| `/vehicles` | Vehicles | Vehicle fleet management |

## Development Workflow

1. **Setup** → [Local Setup Guide](01-Getting-Started/Local-Setup.md)
2. **Learn** → [Architecture Overview](03-Architecture/System-Design.md)
3. **Use API** → [API Integration Guide](02-API-Integration/Generated-Hooks.md)
4. **Build Components** → [Component Guidelines](04-Frontend-Development/Component-Guidelines.md)
5. **Style** → [MUI Customization](05-UI-Components/Customization.md)
6. **Test** → Manual testing in browser
7. **Debug** → [Debugging Guide](06-Development-Guide/Debugging.md)
8. **Commit** → [Git Workflow](06-Development-Guide/Git-Workflow.md)

## Common Tasks

### Create a New Page

1. Create component in `src/pages/MyFeature.tsx`
2. Create folder in `src/components/myFeature/` for sub-components
3. Add route in `src/App.tsx`
4. Add navigation entry in `src/components/AppBar.tsx`
5. Use [[Generated-Hooks|auto-generated hooks]] to fetch data

### Fetch Data from API

```typescript
import { useGetApiOrders } from '../api/generated/orders';

function MyComponent() {
  const { data, isLoading, error } = useGetApiOrders();
  
  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorAlert error={error} />;
  
  return <div>{/* render data */}</div>;
}
```

### Style a Component

```typescript
import { Box, Button } from '@mui/material';

function MyComponent() {
  return (
    <Box sx={{
      display: 'flex',
      gap: 2,
      p: 2,
      bgcolor: 'background.paper'
    }}>
      <Button variant="contained">Click me</Button>
    </Box>
  );
}
```

### Handle Form Validation

See [[Forms]] for form patterns and validation examples.

## Common Issues

| Issue | Solution |
|-------|----------|
| Component not rendering | Check route in [[App.tsx]] |
| API hook not fetching | Verify backend is running on :3000 |
| Styling not applying | Check MUI theme variables |
| TypeScript errors | Run `npm run build` to see all errors |

---

## Resources

- **API Hooks** — [Generated API Documentation](02-API-Integration/Generated-Hooks.md)
- **Component Examples** — [Component Guidelines](04-Frontend-Development/Component-Guidelines.md)
- **Styling Guide** — [MUI Customization](05-UI-Components/Customization.md)
- **Troubleshooting** — [Common Issues](06-Development-Guide/Troubleshooting.md)

## Glossary

- **Hook** — Reusable stateful function (React or React Query)
- **Query** — Fetch operation (GET) managed by React Query
- **Mutation** — Write operation (POST, PATCH, DELETE) managed by React Query
- **Context** — Global state (not cached, updates all subscribers)
- **Component** — Reusable UI piece returning JSX
- **Page** — Route-level component
- **sx prop** — MUI's CSS-in-JS styling system

---

*Generated: $(date)*

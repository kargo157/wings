# WINGS Frontend Documentation

Welcome to the WINGS Poultry Logistics System React frontend documentation.

## Quick Navigation

- **[Getting Started](01-Getting-Started/Local-Setup.md)** — Setup your development environment and run the app locally
- **[API Integration](02-API-Integration/Generated-Hooks.md)** — Learn how to use auto-generated React Query hooks
- **[Architecture](03-Architecture/System-Design.md)** — Understand the React component structure and data flow
- **[Development Guide](06-Development-Guide/Coding-Standards.md)** — React patterns, coding standards, and best practices
- **[UI Components](05-UI-Components/Overview.md)** — Material-UI components and theming

## Available Visualizations

Explore the frontend architecture through visual diagrams:

- 🔗 [Component Dependencies](graphs/code-dependencies.svg) — React component dependency graph
- 📊 [API Endpoints](graphs/api-endpoints.svg) — REST endpoints used by the frontend
- 📈 [Data Flow Diagram](graphs/data-flow.svg) — How data flows through the app

## Tech Stack

- **Framework:** React 19
- **Language:** TypeScript (strict mode)
- **Build Tool:** Vite 7
- **UI Library:** Material-UI (MUI) 7
- **State Management:** React Query (TanStack) v5 + Context API
- **API Client:** Auto-generated via Orval from OpenAPI spec
- **HTTP Client:** Axios 1.13
- **Routing:** React Router 7
- **Utilities:** date-fns, react-hot-toast

## Project Structure

```
wings/
├── src/
│   ├── api/
│   │   ├── docs/
│   │   │   └── openapi.yaml              # OpenAPI spec (source of truth)
│   │   ├── generated/                    # Auto-generated hooks (don't edit!)
│   │   │   ├── users/
│   │   │   ├── orders/
│   │   │   ├── deliveries/
│   │   │   └── ... (one per endpoint)
│   │   └── custom/
│   ├── components/                       # Reusable React components
│   │   ├── AppBar.tsx
│   │   ├── ErrorBoundary.tsx
│   │   └── ... (feature folders)
│   ├── pages/                            # Route pages
│   │   ├── ShopOrders.tsx
│   │   ├── Deliveries.tsx
│   │   └── ... (one per route)
│   ├── context/                          # React Context API
│   │   └── ColorModeContext.tsx
│   ├── lib/
│   │   ├── api-client.ts                 # Axios instance & interceptors
│   │   └── query-client.ts               # React Query configuration
│   ├── App.tsx                           # Main app component & routes
│   └── main.tsx                          # Entry point
├── docs/                                 # Documentation (this folder)
├── vite.config.ts
├── tsconfig.json
├── eslint.config.js
└── package.json
```

## Getting Help

- Check the [Troubleshooting Guide](06-Development-Guide/Troubleshooting.md) for common issues
- Review [Component Guidelines](04-Frontend-Development/Component-Guidelines.md) for writing components
- See [API Integration](02-API-Integration/Generated-Hooks.md) for using API hooks

---

**Last Updated:** $(date)

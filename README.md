# WINGS — Poultry Logistics Management System

A modern React-based web application for managing poultry logistics operations, including users, vehicles, poultry farms, shops, orders, and deliveries.


## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Backend API running at `http://localhost:3000` (or configured via `VITE_API_URL`)

### Installation & Development

```bash
# Install dependencies
npm install

# Start development server with HMR
npm run dev
# Opens at http://localhost:5173

# Build for production
npm run build

# Preview production build locally
npm run preview

# Run linter
npm run lint

# Regenerate API hooks from OpenAPI spec
npm run generate:api
```

## 🏗️ Project Structure

src/
├── components/          # Domain-organized CRUD components
│   ├── shops/          # Shop management (List, Add, Edit, Delete)
│   ├── users/          # User management
│   ├── vehicles/       # Vehicle/fleet management
│   ├── poultryFarms/   # Poultry farm management
│   ├── deliveries/     # Delivery tracking
│   ├── poultryorders/  # Poultry order management
│   ├── shopOrders/     # Shop order management
│   └── AppBar.tsx      # Navigation bar with theme toggle
├── pages/              # Page-level route components
├── api/
│   ├── generated/      # Auto-generated API hooks (Orval)
│   └── docs/           # OpenAPI specification
├── lib/
│   ├── api-client.ts   # Axios instance with interceptors
│   └── query-client.ts # React Query configuration
├── context/            # Global context (ColorMode/Theme)
└── main.tsx            # App entry point


## 📋 Features

### Core Functionality
- **Complete CRUD Operations** — Create, read, update, and delete for all entities
- **Role-Based Access** — Users with driver, manager, and admin roles
- **Real-Time Data** — React Query manages server state with auto-refetching
- **Dark/Light Mode** — Theme toggle in the top navigation bar
- **Responsive Design** — MUI Grid system for mobile and desktop

### Domains Supported
1. **Users** — User management with roles (driver, manager, admin)
2. **Shops** — Customer shop management with location tracking
3. **Vehicles** — Fleet management with vehicle details
4. **Poultry Farms** — Farm data with capacity and operations tracking
5. **Deliveries** — Delivery scheduling and tracking
6. **Orders** — Shop and poultry order management with line items
7. **Hen Types** — Breed catalog management

## 🛠️ Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend Framework** | React 19 + TypeScript 5.8 |
| **Build Tool** | Vite 7 |
| **UI Library** | MUI v7 + MUI X (DataGrid, DatePickers) |
| **State Management** | TanStack React Query v5 |
| **Routing** | react-router-dom v7 |
| **HTTP Client** | Axios with custom interceptors |
| **API Generation** | Orval (OpenAPI → React Query hooks) |
| **Date Handling** | date-fns |
| **Styling** | MUI `sx` prop + global CSS |
| **Linting** | ESLint 9 |

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the project root:

```dotenv
VITE_API_URL=http://localhost:3000
```

For production (`.env.production`):

```dotenv
VITE_API_URL=https://wings-api.yellanti.in
```

### TypeScript Configuration

The project enforces **strict TypeScript** mode with:
- No unused variables/parameters
- Strict null checks
- Strict function types
- All enabled by default in `tsconfig.json`

## 📦 Key Dependencies

| Package | Purpose |
|---------|---------|
| `@mui/material` | Component library |
| `@mui/x-data-grid` | Data tables with sorting/filtering |
| `@mui/x-date-pickers` | Date/time input components |
| `@tanstack/react-query` | Server state management & caching |
| `axios` | HTTP client |
| `orval` | Auto-generate API hooks from OpenAPI |
| `react-router-dom` | Client-side routing |

## 🎯 Development Patterns

### Component Architecture (CRUD Pattern)

Each domain follows a consistent structure:


src/components/<domain>/
├── <Domain>List.tsx       # DataGrid with CRUD actions
├── Add<Domain>.tsx        # Create dialog + mutation
├── Edit<Domain>.tsx       # Edit dialog + mutation
├── Delete<Domain>.tsx     # Delete confirmation + mutation
└── <Domain>Form.tsx       # Reusable form with validation


**Example:** Shops domain
- `ShopList.tsx` — displays all shops in a table
- `AddShop.tsx` — "Add" button opens a dialog with the form
- `EditShop.tsx` — "Edit" button opens pre-filled form
- `DeleteShop.tsx` — "Delete" button shows confirmation dialog

### API Integration (Orval + React Query)

All API hooks are **auto-generated** from the OpenAPI spec (`src/api/docs/openapi.yaml`):

```tsx
import { useGetApiShops, usePostApiShops, getGetApiShopsQueryKey } from '../api/generated/shops/shops';
import { useQueryClient } from '@tanstack/react-query';

export function ShopList() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useGetApiShops();
  const { mutate: createShop } = usePostApiShops();

  const handleSuccess = () => {
    // Invalidate the list query to refetch
    queryClient.invalidateQueries({ queryKey: getGetApiShopsQueryKey() });
  };

  // ...
}
```

### Regenerating API Types

When the backend API changes:

```bash
npm run generate:api
```

This regenerates:
- Type definitions (`src/api/generated/models/`)
- API hooks (`src/api/generated/*/`)
- All TypeScript types sync automatically

### Form Validation

Forms validate on submit and display errors inline:

```tsx
const validateForm = () => {
  const newErrors: Partial<Record<keyof ShopInput, string>> = {};
  
  if (!formData.code) {
    newErrors.code = 'Code is required';
  }
  // Additional validation...
  
  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};
```

### Theme Management

Access the current theme or toggle dark/light mode:

```tsx
import { useColorMode } from '../context/ColorModeContext';
import { useTheme } from '@mui/material';

export function MyComponent() {
  const { mode, toggleColorMode } = useColorMode();
  const theme = useTheme();
  
  return (
    <Box sx={{ color: theme.palette.text.primary }}>
      <button onClick={toggleColorMode}>Toggle Theme</button>
    </Box>
  );
}
```

## 📝 Build & Deployment

### Production Build

```bash
npm run build
```

This runs:
1. `tsc -b` — Full TypeScript type checking (strict mode)
2. `vite build` — Optimized production bundle to `dist/`

**Important:** The `tsc` step catches errors that Vite's transpiler misses. Do not skip it.

### Preview Production Build

```bash
npm run preview
```

Serves the `dist/` folder locally to verify the production build.

## 🚨 Important Notes

### Auto-Generated Files
**Do not manually edit** files in `src/api/generated/`. They are auto-generated by Orval. To update them:
1. Modify the API backend or OpenAPI spec
2. Run `npm run generate:api`

### TypeScript Strict Mode
All strict checks are **enabled** and must be satisfied before the build succeeds:
- `noUnusedLocals` — unused variables
- `noUnusedParameters` — unused function params
- Strict null checks
- Strict function types

If the build fails on `tsc -b`, fix the TypeScript errors before submitting a PR.

### Authentication
Currently, authentication is **not implemented**. To add auth tokens:
1. Update the request interceptor in `src/lib/api-client.ts`
2. Inject the token into request headers

## 🧪 Testing & Debugging

- **React Query DevTools** — Installed but needs to be activated (see `src/App.tsx` comments)
- **Browser DevTools** — React/Redux DevTools work with React Query
- **API Debugging** — Check browser Network tab or add console logs to `src/lib/api-client.ts` interceptors

## 📚 Resources

- [React Documentation](https://react.dev/)
- [Vite Guide](https://vite.dev/)
- [MUI Component Library](https://mui.com/)
- [React Query Documentation](https://tanstack.com/query/latest)
- [Orval Code Generation](https://orval.dev/)
- [OpenAPI Specification](https://swagger.io/specification/)

## 📧 Support

For issues, questions, or feature requests, please reach out to the Wings API Team.

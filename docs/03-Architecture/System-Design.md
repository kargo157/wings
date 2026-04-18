# Frontend Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│              Browser / User Interface                        │
│  - Pages (Route components)                                  │
│  - Components (Functional, Presentational)                   │
│  - Forms & User Input                                        │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ User Events
                       │ (clicks, form submissions)
                       │
┌──────────────────────▼──────────────────────────────────────┐
│         React Component Tree                                 │
│  - App.tsx (Router & Layout)                                 │
│  - AppBar.tsx (Navigation)                                   │
│  - Pages (ShopOrders, Deliveries, etc.)                      │
│  - Feature Components                                        │
│  - Presentational Components                                 │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ Data Updates
                       │ useQuery / useMutation
                       │
┌──────────────────────▼──────────────────────────────────────┐
│      React Query (State Management)                          │
│  - Query Cache (API data)                                    │
│  - Query Client                                              │
│  - Mutations (POST, PATCH, DELETE)                           │
│  - Cache invalidation                                        │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ API Requests
                       │
┌──────────────────────▼──────────────────────────────────────┐
│       Axios HTTP Client                                      │
│  - Request Interceptors                                      │
│    └── Add Authorization header                              │
│  - Response Interceptors                                     │
│    └── Handle errors globally                                │
│  - Base URL: http://localhost:3000                           │
│  - Default headers                                           │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ HTTP Requests/Responses
                       │ JSON
                       │
┌──────────────────────▼──────────────────────────────────────┐
│       REST API Backend (wings-api)                           │
│  - Express.js Server                                         │
│  - Route Handlers                                            │
│  - Controllers & Business Logic                              │
│  - Database Queries                                          │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ SQL Queries
                       │
┌──────────────────────▼──────────────────────────────────────┐
│       PostgreSQL Database                                    │
│  - Tables                                                    │
│  - Relationships                                             │
│  - Data Persistence                                          │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow Example: Load Shop Orders

```
1. USER NAVIGATION
   └── Click "Shop Orders" in AppBar

2. ROUTE CHANGE
   └── React Router navigates to /shoporders
       └── Mounts ShopOrders.tsx page component

3. DATA FETCHING
   └── useGetApiOrders() hook fires
       └── React Query checks cache
           ├── If cached: return immediately
           └── If not cached: make API request

4. API REQUEST
   └── Axios GET /api/orders
       ├── Interceptor adds Authorization header
       ├── Request sent to backend
       └── Backend processes & returns JSON

5. RESPONSE HANDLING
   └── React Query receives data
       ├── Stores in cache
       └── Triggers component re-render

6. DISPLAY
   └── Component renders with data
       └── User sees shop orders list

7. USER ACTION (Optional)
   └── User updates an order
       └── useMutations (PATCH /orders/:id)
       └── React Query invalidates cache
       └── Data re-fetched automatically
       └── UI updates
```

## Component Hierarchy

```
App.tsx
├── Router
├── AppBar
│   ├── Logo
│   ├── Navigation Links
│   ├── Theme Toggle
│   └── User Menu
├── Routes
│   ├── ShopOrders/
│   │   ├── ShopOrdersList
│   │   │   ├── FilterPanel
│   │   │   ├── DataGrid
│   │   │   └── BulkActions
│   │   └── OrderDetail
│   ├── Deliveries/
│   │   ├── DeliveryMap
│   │   ├── DeliveryList
│   │   └── DeliveryForm
│   ├── Collections/
│   │   ├── CollectionsList
│   │   ├── CollectionForm
│   │   └── PaymentHistory
│   └── ... (other pages)
└── ErrorBoundary
    └── ErrorFallback
```

## State Management Strategy

### React Query (API Data)

```typescript
// Fetching data
const { data, isLoading, error } = useGetApiOrders();

// Mutating data
const mutation = usePostApiOrders();
mutation.mutate({ shopCode, quantity });

// Invalidating cache
queryClient.invalidateQueries(['orders']);
```

**Use React Query for:**
- API responses (GET requests)
- Server-side data
- Anything that changes on server

### Context API (UI State)

```typescript
// Example: Color mode
const { mode, toggleColorMode } = useColorMode();

// Example: Auth state
const { userId, setUserId } = useAuth();
```

**Use Context for:**
- UI preferences (theme, language)
- User authentication state
- Global UI state (sidebar open/closed)
- NOT for frequently changing data (use React Query)

## Directory Structure

```
src/
├── api/
│   ├── docs/
│   │   └── openapi.yaml                # OpenAPI spec (source of truth)
│   ├── generated/                      # Auto-generated by Orval (don't edit!)
│   │   ├── collections/
│   │   ├── orders/
│   │   ├── deliveries/
│   │   ├── models/                     # Generated TypeScript types
│   │   └── ... (one per API endpoint group)
│   └── custom/
│       └── ordersApi.ts                # Custom API logic
│
├── components/
│   ├── AppBar.tsx                      # Top navigation bar
│   ├── ErrorBoundary.tsx               # Error fallback
│   ├── collections/
│   │   ├── CollectionList.tsx
│   │   ├── CollectionForm.tsx
│   │   └── CollectionDetail.tsx
│   ├── orders/
│   │   ├── ShopOrdersList.tsx
│   │   ├── OrderForm.tsx
│   │   └── ... (feature components)
│   └── ... (one folder per feature)
│
├── pages/                              # Route pages (lazy loaded)
│   ├── Collections.tsx
│   ├── Delivery.tsx
│   ├── DeliveryExpenses.tsx
│   ├── Rates.tsx
│   ├── ShopOrders.tsx
│   ├── Deliveries.tsx
│   └── ... (one per route)
│
├── context/
│   ├── ColorModeContext.tsx            # Light/dark theme
│   └── AuthContext.tsx                 # User authentication
│
├── lib/
│   ├── api-client.ts                   # Axios instance & interceptors
│   └── query-client.ts                 # React Query configuration
│
├── App.tsx                             # Main app, routes, theme provider
├── main.tsx                            # React DOM render, Query provider
└── vite-env.d.ts                       # Vite type definitions
```

## Key Design Patterns

### Page Pattern

Pages are thin wrappers around feature components:

```typescript
// pages/ShopOrders.tsx
import { ShopOrdersDetail } from '../components/orders/ShopOrdersDetail';

export default function ShopOrders() {
  return <ShopOrdersDetail />;
}
```

### Feature Component Pattern

Feature components manage a section of the app:

```typescript
// components/orders/ShopOrdersDetail.tsx
export function ShopOrdersDetail() {
  const { data, isLoading } = useGetApiOrders();
  const [selectedOrder, setSelectedOrder] = useState(null);
  
  return (
    <Box>
      <ShopOrdersList data={data} onSelect={setSelectedOrder} />
      {selectedOrder && <OrderDetail id={selectedOrder.id} />}
    </Box>
  );
}
```

### Presentational Component Pattern

Presentational components are pure, reusable UI:

```typescript
// components/orders/OrderRow.tsx
interface OrderRowProps {
  order: Order;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export function OrderRow({ order, isSelected, onSelect }: OrderRowProps) {
  return (
    <TableRow selected={isSelected} onClick={() => onSelect(order.id)}>
      <TableCell>{order.code}</TableCell>
      <TableCell>{order.shopCode}</TableCell>
    </TableRow>
  );
}
```

## Styling Approach

### MUI System

Use MUI's `sx` prop for styling:

```typescript
<Box sx={{
  display: 'flex',
  gap: 2,
  p: 2,
  bgcolor: 'background.paper',
  borderRadius: 1
}}>
  <Button variant="contained">Click me</Button>
</Box>
```

### Theme Integration

Access theme in components:

```typescript
import { useTheme } from '@mui/material';

export function MyComponent() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  
  return <Box sx={{ color: isDark ? 'white' : 'black' }} />;
}
```

## Error Handling

### API Errors

Axios interceptor handles errors globally:

```typescript
// lib/api-client.ts
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Redirect to login
    }
    return Promise.reject(error);
  }
);
```

### Component Error Boundaries

ErrorBoundary catches render errors:

```typescript
<ErrorBoundary fallback={<ErrorFallback />}>
  <MyComponent />
</ErrorBoundary>
```

---

Next: [[Route-Structure|Route Configuration]] or [[Component-Guidelines|Writing Components]]

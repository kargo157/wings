# Component Guidelines

## Naming Conventions

### File Naming

```typescript
// ✅ Good: PascalCase for component files
ShopOrdersList.tsx
CollectionForm.tsx
ErrorBoundary.tsx

// ❌ Bad: lowercase or kebab-case
shopOrdersList.tsx
collection-form.tsx
errorBoundary.tsx
```

### Component Naming

```typescript
// ✅ Good: PascalCase matching file name
export function ShopOrdersList() { }
export function CollectionForm() { }

// ❌ Bad: camelCase or confusing names
export function shopOrdersList() { }
export function form() { }
```

### Props Interface Naming

```typescript
// ✅ Good: ComponentName + Props
interface ShopOrdersListProps {
  orders: Order[];
  onSelect: (id: string) => void;
}

// ❌ Bad: Props or component name + P
interface Props { }
interface ShopOrdersListP { }
```

### Folder Structure

```
components/
├── collections/
│   ├── CollectionList.tsx          # Feature component
│   ├── CollectionForm.tsx          # Feature component
│   ├── CollectionRow.tsx           # Presentational component
│   └── index.ts                    # Export barrel
├── orders/
│   ├── ShopOrdersList.tsx
│   └── ... (organized by feature)
├── AppBar.tsx                      # Global component
└── ErrorBoundary.tsx               # Global component
```

## Component Patterns

### Functional Components with TypeScript

```typescript
// ✅ Good: Typed props interface
interface ShopOrdersListProps {
  orders: Order[];
  isLoading: boolean;
  error?: Error;
  onSelect: (id: string) => void;
}

export function ShopOrdersList({
  orders,
  isLoading,
  error,
  onSelect
}: ShopOrdersListProps) {
  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorAlert error={error} />;
  
  return (
    <List>
      {orders.map(order => (
        <OrderRow
          key={order.id}
          order={order}
          onSelect={onSelect}
        />
      ))}
    </List>
  );
}

// ❌ Bad: Untyped props
export function ShopOrdersList(props) {
  const { orders, onSelect } = props;
  // No types - TypeScript errors
}

// ❌ Bad: Using 'any' type
interface ShopOrdersListProps {
  orders: any[];  // Too generic!
  onSelect: any;  // Can't catch errors
}
```

### Feature vs Presentational Components

```typescript
// ✅ Feature Component: Manages data & logic
export function OrderDetail({ orderId }: { orderId: string }) {
  const { data: order } = useGetApiOrdersId(orderId);
  const [isEditing, setIsEditing] = useState(false);
  const mutation = usePatchApiOrders();
  
  const handleUpdate = (updates: Partial<Order>) => {
    mutation.mutate({ ...order, ...updates });
  };
  
  return (
    <OrderDetailView
      order={order}
      isEditing={isEditing}
      onEdit={() => setIsEditing(true)}
      onUpdate={handleUpdate}
    />
  );
}

// ✅ Presentational Component: Pure UI
interface OrderDetailViewProps {
  order: Order;
  isEditing: boolean;
  onEdit: () => void;
  onUpdate: (updates: Partial<Order>) => void;
}

export function OrderDetailView({
  order,
  isEditing,
  onEdit,
  onUpdate
}: OrderDetailViewProps) {
  return (
    <Card>
      <CardContent>
        <Typography>{order.code}</Typography>
        {isEditing ? (
          <EditForm order={order} onSave={onUpdate} />
        ) : (
          <Button onClick={onEdit}>Edit</Button>
        )}
      </CardContent>
    </Card>
  );
}
```

## State Management

### Using React Query

```typescript
// ✅ Good: Proper hook naming and error handling
export function OrdersList() {
  const {
    data: orders,
    isLoading,
    error,
    refetch
  } = useGetApiOrders();
  
  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorAlert onRetry={() => refetch()} />;
  
  return <DataGrid rows={orders} />;
}

// ❌ Bad: Ignoring error state
const { data } = useGetApiOrders();
return <DataGrid rows={data} />; // Crashes if error!

// ❌ Bad: Not using hook properly
const orders = useGetApiOrders().data.orders;
// This will crash if data is undefined!
```

### Using Context API

```typescript
// ✅ Good: For UI state, not API data
export function ThemeToggle() {
  const { toggleColorMode } = useColorMode();
  
  return (
    <IconButton onClick={toggleColorMode}>
      <DarkModeIcon />
    </IconButton>
  );
}

// ❌ Bad: Using Context for API data
// Don't do this - use React Query instead!
const OrderContext = createContext<Order[]>([]);
```

## Props Guidelines

```typescript
// ✅ Good: Required vs optional clear
interface OrderFormProps {
  orderId: string;           // Required
  onSuccess?: () => void;    // Optional
  isReadOnly?: boolean;      // Optional with default
}

// ❌ Bad: Everything could be optional
interface OrderFormProps {
  orderId?: string;
  onSuccess?: () => void;
  isReadOnly?: boolean;
  // Is orderId really optional?
}

// ✅ Good: Use specific types
interface OrderFormProps {
  status: 'Pending' | 'Completed' | 'Cancelled';
  quantity: number;  // Not string!
}

// ❌ Bad: String for everything
interface OrderFormProps {
  status: string;    // What values are valid?
  quantity: string;  // Why string? Should be number!
}
```

## Event Handlers

```typescript
// ✅ Good: Named callbacks with correct signature
interface SearchProps {
  onSearch: (query: string) => void;
  onClear: () => void;
  onItemSelect: (id: string) => void;
}

export function Search({ onSearch, onClear, onItemSelect }: SearchProps) {
  return (
    <>
      <TextField onChange={e => onSearch(e.target.value)} />
      <Button onClick={onClear}>Clear</Button>
      <List>
        {items.map(item => (
          <ListItem key={item.id} onClick={() => onItemSelect(item.id)}>
            {item.name}
          </ListItem>
        ))}
      </List>
    </>
  );
}

// ❌ Bad: Generic handler names
interface SearchProps {
  onHandle: (data: any) => void;  // Too vague!
  onClick: (event: any) => void;   // Which click?
}
```

## Styling

### Using MUI sx Prop

```typescript
// ✅ Good: Use sx for component-specific styles
export function OrderCard() {
  return (
    <Card sx={{
      display: 'flex',
      gap: 2,
      p: 2,
      '&:hover': {
        boxShadow: 4
      }
    }}>
      {/* content */}
    </Card>
  );
}

// ✅ Good: Extract to variable if complex
const cardStyles = {
  display: 'flex',
  gap: 2,
  p: 2,
  borderRadius: 1,
  '&:hover': { boxShadow: 4 }
};

// ❌ Bad: Inline styles (not responsive)
<div style={{ color: 'red', fontSize: '16px' }} />

// ❌ Bad: Hardcoded colors (breaks dark mode)
<Box sx={{ color: '#ffffff' }} />  // Use theme instead!
```

### Using Theme Values

```typescript
// ✅ Good: Reference theme colors
<Box sx={{
  bgcolor: 'background.paper',      // Adapts to theme
  color: 'text.primary',             // Adapts to theme
  borderColor: 'divider'             // Adapts to theme
}} />

// ❌ Bad: Hardcoded colors
<Box sx={{
  bgcolor: '#ffffff',                // Doesn't adapt!
  color: '#333333',                  // Breaks in dark mode!
}} />
```

## Form Patterns

```typescript
// ✅ Good: Controlled components with validation
interface OrderFormProps {
  onSubmit: (data: OrderFormData) => Promise<void>;
}

export function OrderForm({ onSubmit }: OrderFormProps) {
  const [formData, setFormData] = useState<OrderFormData>({
    shopCode: '',
    quantity: 0
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' })); // Clear error on change
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate
    const validationErrors = validateOrderForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    // Submit
    try {
      setIsSubmitting(true);
      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <TextField
        name="shopCode"
        value={formData.shopCode}
        onChange={handleChange}
        error={!!errors.shopCode}
        helperText={errors.shopCode}
      />
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving...' : 'Save'}
      </Button>
    </form>
  );
}
```

## Common Mistakes to Avoid

```typescript
// ❌ Missing error boundary
function RiskyComponent() {
  const data = risky.operation();  // Can crash!
  return <div>{data.value}</div>;
}

// ✅ Add error boundary or error handling
<ErrorBoundary>
  <RiskyComponent />
</ErrorBoundary>

// ❌ Infinite re-render loop
function BadComponent() {
  const [count, setCount] = useState(0);
  // This effect runs every render!
  useEffect(() => {
    setCount(count + 1);
  });
  return <div>{count}</div>;
}

// ✅ Add dependency array
useEffect(() => {
  // This runs only once
}, []);

// ❌ Direct state mutations
function BadComponent({ items }: { items: Order[] }) {
  items[0].quantity = 5;  // Direct mutation!
  return <div>{items[0].quantity}</div>;
}

// ✅ Create new array
function GoodComponent({ items }: { items: Order[] }) {
  const updated = items.map((item, i) =>
    i === 0 ? { ...item, quantity: 5 } : item
  );
  return <div>{updated[0].quantity}</div>;
}
```

---

See [[React-Patterns]] for more advanced patterns.

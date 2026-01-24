# Wings API - Complete Database Schema

## Overview

9 tables with full relationships for a hub-and-spoke poultry logistics system.

---

## Tables & Columns

### 1. **users** (User Management)

```
id (INTEGER) - Primary Key, Auto-increment
├─ username (STRING[50]) - Unique, Not Null
├─ firstName (STRING[100]) - Not Null
├─ lastName (STRING[100]) - Not Null
├─ email (STRING[255]) - Unique, Not Null
├─ phone (STRING[20]) - Not Null
├─ role (ENUM) - 'admin', 'driver', 'manager', 'user' (Default: 'user')
├─ status (ENUM) - 'Active', 'Inactive' (Default: 'Active')
├─ createdAt (DATE) - Default: CURRENT_TIMESTAMP
├─ updatedAt (DATE) - Default: CURRENT_TIMESTAMP
└─ deletedAt (DATE) - Soft delete, Nullable

INDEXES:
  • email (UNIQUE)
  • username (UNIQUE)
  • status
```

---

### 2. **vehicles** (Transport Fleet)

```
id (INTEGER) - Primary Key, Auto-increment
├─ registrationNumber (STRING) - Unique, Not Null
├─ vehicleType (STRING) - Not Null (Default: 'pickup')
├─ make (STRING) - Nullable
├─ model (STRING) - Nullable
├─ year (INTEGER) - Nullable
├─ henCapacity (INTEGER) - Not Null (Default: 0)
├─ status (ENUM) - 'Active', 'Inactive', 'Maintenance' (Default: 'Active')
├─ createdAt (DATE) - Default: CURRENT_TIMESTAMP
├─ updatedAt (DATE) - Default: CURRENT_TIMESTAMP
└─ deletedAt (DATE) - Soft delete, Nullable

INDEXES:
  • registrationNumber (UNIQUE)
  • status
```

---

### 3. **hen_types** (Poultry Breeds)

```
id (INTEGER) - Primary Key, Auto-increment
├─ code (STRING[50]) - Unique, Not Null
├─ name (STRING[100]) - Not Null
├─ description (TEXT) - Nullable
├─ createdAt (DATE) - Default: CURRENT_TIMESTAMP
└─ updatedAt (DATE) - Default: CURRENT_TIMESTAMP

INDEXES:
  • code (UNIQUE)
```

---

### 4. **poultry_farms** (Suppliers)

```
id (INTEGER) - Primary Key, Auto-increment
├─ code (STRING[50]) - Unique, Not Null
├─ name (STRING[100]) - Not Null
├─ location (STRING[255]) - Nullable
├─ owner (STRING[100]) - Nullable
├─ pointOfContactName (STRING[100]) - Nullable
├─ pointOfContactPhone (STRING[20]) - Nullable
├─ phone (STRING[20]) - Nullable
├─ status (ENUM) - 'Active', 'Inactive' (Default: 'Active')
├─ createdAt (DATE) - Default: CURRENT_TIMESTAMP
└─ updatedAt (DATE) - Default: CURRENT_TIMESTAMP

INDEXES:
  • code (UNIQUE)
  • status
```

---

### 5. **shops** (Retail Outlets)

```
id (INTEGER) - Primary Key, Auto-increment
├─ code (STRING[50]) - Unique, Not Null
├─ name (STRING[100]) - Not Null
├─ owner (STRING[100]) - Nullable
├─ phoneNumber (STRING[20]) - Nullable
├─ location (STRING[255]) - Nullable
├─ status (ENUM) - 'Active', 'Inactive' (Default: 'Active')
├─ discountPrice (DECIMAL[10,2]) - Nullable (Default: 0)
├─ createdAt (DATE) - Default: CURRENT_TIMESTAMP
├─ updatedAt (DATE) - Default: CURRENT_TIMESTAMP
└─ deletedAt (DATE) - Soft delete, Nullable

INDEXES:
  • code (UNIQUE)
  • status
```

---

### 6. **deliveries** (Delivery Routes)

```
id (UUID) - Primary Key, Default: UUIDV4
├─ status (ENUM) - 'Planned', 'Out For Delivery', 'Completed', 'Cancelled'
├─ vehicleId (INTEGER) - FK → vehicles.id (Nullable)
├─ driverId (INTEGER) - FK → users.id (Nullable)
├─ deliveryDate (DATE) - Nullable (Default: CURRENT_TIMESTAMP)
├─ startedAt (DATE) - Nullable
├─ completedAt (DATE) - Nullable
├─ totalShopOrderIds (JSON) - Array of shop order IDs (Default: [])
├─ totalPoultryOrderIds (JSON) - Array of poultry order IDs (Default: [])
├─ totalPlannedHens (INTEGER) - Nullable
├─ totalDeliveredHens (INTEGER) - Nullable
├─ totalPlannedWeight (DECIMAL[10,2]) - Nullable
├─ totalActualWeight (DECIMAL[10,2]) - Nullable
├─ amountReceived (DECIMAL[10,2]) - Nullable (Default: 0)
├─ paymentMethod (STRING) - Nullable
├─ paymentDate (DATE) - Nullable
├─ henDeliveries (JSON) - Delivery details (Default: [])
├─ createdAt (DATE) - Default: CURRENT_TIMESTAMP
└─ updatedAt (DATE) - Default: CURRENT_TIMESTAMP

INDEXES:
  • vehicleId
  • driverId
  • status
  • deliveryDate

FOREIGN KEYS:
  • vehicleId → vehicles.id (CASCADE, SET NULL)
  • driverId → users.id (CASCADE, SET NULL)
```

---

### 7. **shop_orders** (Retail Demand)

```
orderId (UUID) - Primary Key, Default: UUIDV4
├─ orderCode (STRING) - Unique, Not Null
├─ shopName (STRING) - Not Null
├─ shopCode (STRING) - Not Null
├─ status (ENUM) - 'Ordered', 'Out For Delivery', 'Cancelled', 'Delivered'
├─ orderDate (DATE) - Default: CURRENT_TIMESTAMP
├─ scheduledDeliveryDate (DATE) - Nullable
├─ assignedVehicleId (INTEGER) - Nullable (No FK constraint)
├─ shopId (INTEGER) - FK → shops.id (Nullable)
├─ deliveryId (UUID) - FK → deliveries.id (Nullable)
├─ handledByUserId (INTEGER) - FK → users.id (Nullable)
├─ orderDetails (JSON) - Order metadata (Default: [])
├─ henQuantity (INTEGER) - Not Null (Default: 1)
├─ deliveredQuantity (INTEGER) - Nullable
├─ deliveredWeight (DECIMAL[10,2]) - Nullable
├─ poultryOrderIds (JSON) - Array of linked poultry orders (Default: [])
├─ deliveredAt (DATE) - Nullable
├─ createdAt (DATE) - Default: CURRENT_TIMESTAMP
├─ updatedAt (DATE) - Default: CURRENT_TIMESTAMP
└─ deletedAt (DATE) - Soft delete, Nullable

INDEXES:
  • orderCode (UNIQUE)
  • shopId
  • deliveryId
  • handledByUserId
  • status

FOREIGN KEYS:
  • shopId → shops.id (CASCADE, SET NULL)
  • deliveryId → deliveries.id (CASCADE, SET NULL)
  • handledByUserId → users.id (CASCADE, SET NULL)
```

---

### 8. **poultry_orders** (Farm Supply)

```
id (INTEGER) - Primary Key, Auto-increment
├─ poultryOrderCode (STRING[100]) - Unique, Not Null
├─ date (DATE) - Default: CURRENT_TIMESTAMP
├─ poultryFarmId (INTEGER) - FK → poultry_farms.id (Not Null)
├─ poultryFarmName (STRING[100]) - Not Null
├─ vehicleId (INTEGER) - FK → vehicles.id (Nullable)
├─ registrationNumber (STRING[50]) - Nullable
├─ birds (INTEGER) - Not Null
├─ totalWeight (DECIMAL[10,2]) - Not Null
├─ deliveredWeight (DECIMAL[10,2]) - Nullable
├─ tentativePrice (DECIMAL[10,2]) - Not Null
├─ billingPrice (DECIMAL[10,2]) - Not Null
├─ status (ENUM) - 'Created', 'Scheduled', 'In Transit', 'Delivered', 'Settled', 'Cancelled'
├─ deliveryId (UUID) - FK → deliveries.id (Nullable)
├─ collectionStartedAt (DATE) - Nullable
├─ collectionCompletedAt (DATE) - Nullable
├─ deliveryStartedAt (DATE) - Nullable
├─ deliveryCompletedAt (DATE) - Nullable
├─ createdAt (DATE) - Default: CURRENT_TIMESTAMP
└─ updatedAt (DATE) - Default: CURRENT_TIMESTAMP

INDEXES:
  • poultryOrderCode (UNIQUE)
  • poultryFarmId
  • vehicleId
  • deliveryId
  • status
  • date

FOREIGN KEYS:
  • poultryFarmId → poultry_farms.id (CASCADE, SET NULL)
  • vehicleId → vehicles.id (CASCADE, SET NULL)
  • deliveryId → deliveries.id (CASCADE, SET NULL)
```

---

### 9. **delivery_line_items** (Delivery Stops)

```
id (INTEGER) - Primary Key, Auto-increment
├─ deliveryId (UUID) - FK → deliveries.id (Not Null)
├─ shopOrderId (UUID) - FK → shop_orders.orderId (Not Null)
├─ stopSequence (INTEGER) - Not Null (Order of stops: 1, 2, 3...)
├─ plannedHenCount (INTEGER) - Not Null
├─ plannedWeight (DECIMAL[10,2]) - Not Null
├─ actualHenCount (INTEGER) - Nullable
├─ actualWeight (DECIMAL[10,2]) - Nullable
├─ deliveredAt (DATE) - Nullable
├─ status (ENUM) - 'Pending', 'In Transit', 'Delivered', 'Returned'
├─ createdAt (DATE) - Default: CURRENT_TIMESTAMP
└─ updatedAt (DATE) - Default: CURRENT_TIMESTAMP

INDEXES:
  • deliveryId
  • shopOrderId
  • stopSequence
  • status

FOREIGN KEYS:
  • deliveryId → deliveries.id (CASCADE, CASCADE)
  • shopOrderId → shop_orders.orderId (CASCADE, CASCADE)
```

---

## Relationships Diagram

```
users
  ├─ (1:M) → deliveries (driverId)
  ├─ (1:M) → shop_orders (handledByUserId)
  └─ (role: admin, driver, manager, user)

vehicles
  ├─ (1:M) → deliveries (vehicleId)
  ├─ (1:M) → poultry_orders (vehicleId)
  └─ (capacity: henCapacity)

hen_types
  └─ (Referenced by: poultry_farms)

poultry_farms
  ├─ (1:M) → poultry_orders (poultryFarmId)
  └─ (status: Active, Inactive)

shops
  ├─ (1:M) → shop_orders (shopId)
  └─ (status: Active, Inactive)

deliveries
  ├─ (M:1) ← users (driverId)
  ├─ (M:1) ← vehicles (vehicleId)
  ├─ (1:M) → shop_orders (deliveryId)
  ├─ (1:M) → poultry_orders (deliveryId)
  ├─ (1:M) → delivery_line_items (deliveryId)
  └─ (status: Planned → Out For Delivery → Completed)

shop_orders
  ├─ (M:1) ← shops (shopId)
  ├─ (M:1) ← deliveries (deliveryId)
  ├─ (M:1) ← users (handledByUserId)
  ├─ (1:M) → delivery_line_items (shopOrderId)
  └─ (status: Ordered → Out For Delivery → Delivered)

poultry_orders
  ├─ (M:1) ← poultry_farms (poultryFarmId)
  ├─ (M:1) ← vehicles (vehicleId)
  ├─ (M:1) ← deliveries (deliveryId)
  └─ (status: Created → Scheduled → In Transit → Delivered → Settled)

delivery_line_items
  ├─ (M:1) ← deliveries (deliveryId)
  └─ (M:1) ← shop_orders (shopOrderId)
```

---

## Key Relationships

### 1. **Hub-and-Spoke Pattern**

- **Hub**: Deliveries (central coordination point)
- **Spokes**:
  - Shop Orders (retail demand endpoints)
  - Poultry Orders (farm supply endpoints)
  - Delivery Line Items (explicit stops within routes)

### 2. **Multi-Stop Route Management**

```
Delivery (1) ──┬─→ (M) DeliveryLineItem
               │   (Represents each stop in the route)
               │
               └─→ (M) ShopOrder (via DeliveryLineItem→ShopOrder)
```

### 3. **Supply Chain Flow**

```
PoultryFarm → PoultryOrder → Delivery → DeliveryLineItem → ShopOrder → Shop
```

### 4. **State Machines**

**Delivery States**:

- Planned → Out For Delivery → Completed
- (Can transition to Cancelled from any state)

**Shop Order States**:

- Ordered → Out For Delivery → Delivered
- (Can transition to Cancelled from any state)

**Poultry Order States**:

- Created → Scheduled → In Transit → Delivered → Settled
- (Can transition to Cancelled from any state)

---

## Foreign Key Constraints

| Table               | FK Column       | References          | Constraint         |
| ------------------- | --------------- | ------------------- | ------------------ |
| deliveries          | vehicleId       | vehicles.id         | CASCADE / SET NULL |
| deliveries          | driverId        | users.id            | CASCADE / SET NULL |
| shop_orders         | shopId          | shops.id            | CASCADE / SET NULL |
| shop_orders         | deliveryId      | deliveries.id       | CASCADE / SET NULL |
| shop_orders         | handledByUserId | users.id            | CASCADE / SET NULL |
| poultry_orders      | poultryFarmId   | poultry_farms.id    | CASCADE / SET NULL |
| poultry_orders      | vehicleId       | vehicles.id         | CASCADE / SET NULL |
| poultry_orders      | deliveryId      | deliveries.id       | CASCADE / SET NULL |
| delivery_line_items | deliveryId      | deliveries.id       | CASCADE / CASCADE  |
| delivery_line_items | shopOrderId     | shop_orders.orderId | CASCADE / CASCADE  |

---

## Data Types Summary

| Type          | Usage                            |
| ------------- | -------------------------------- |
| INTEGER       | IDs, Counts, Capacities          |
| UUID          | Route/Order identifiers          |
| STRING        | Codes, Names, Locations          |
| DECIMAL(10,2) | Prices, Weights                  |
| DATE          | Timestamps, Event dates          |
| JSON          | Array data (order IDs, metadata) |
| ENUM          | Status values, Roles             |
| TEXT          | Descriptions                     |

---

## Key Indexes

- All Primary Keys are indexed
- All Foreign Keys are indexed
- Status fields indexed (for filtering)
- Unique constraints indexed (username, email, registration numbers, codes)
- Date fields indexed (for range queries)

---

## Notable Design Decisions

1. **Explicit DeliveryLineItem Model**
   - Represents each stop in a multi-stop delivery route
   - Allows per-stop tracking (planned vs actual delivery)
   - Enables weight variance calculation at stop level

2. **JSON Arrays for Flexible Relationships**
   - `totalShopOrderIds` and `totalPoultryOrderIds` in deliveries
   - `poultryOrderIds` in shop_orders
   - Allows many-to-many without intermediate tables for aggregation

3. **Soft Deletes**
   - Users, Shops, ShopOrders support soft deletes via `deletedAt`
   - Maintains data integrity and audit trail

4. **Nullable Foreign Keys**
   - Most FKs are nullable (except poultryFarmId in poultry_orders)
   - Allows partial data entry during order creation

5. **Cascading Actions**
   - Most FKs use CASCADE on update and SET NULL on delete
   - delivery_line_items uses CASCADE on both (children deleted with parent)

export const shops = [
  {
    id: 1,
    code: 'SHP-001',
    name: 'Main Street Poultry',
    owner: 'Alice',
    discountPrice: 12.5,
    phoneNumber: '+123456789',
    location: '123 Main St',
    status: 'active',
  },
  {
    id: 2,
    code: 'SHP-002',
    name: 'Farmers Market Shop',
    owner: 'Bob',
    discountPrice: 8.75,
    phoneNumber: '+198765432',
    location: '45 Market Rd',
    status: 'inactive',
  },
];

export const users = [
  {
    id: 1,
    username: 'admin',
    fullName: 'Admin User',
    email: 'admin@example.com',
  },
];

export const vehicles = [
  {
    id: 1,
    registrationNumber: 'AB-123-CD',
    model: 'Type A',
    status: 'Active',
  },
  {
    id: 2,
    registrationNumber: 'EF-456-GH',
    model: 'Type B',
    status: 'Maintenance',
  },
];

export const poultryFarms = [
  {
    id: 1,
    name: 'Happy Farm',
    owner: 'Farmer John',
    location: 'Hill Valley',
  },
];

export const poultryOrders = [
  {
    orderID: 101,
    poultryOrderCode: 'PO-101',
    poultryFarmId: 1,
    scheduledDate: '2026-03-01',
    status: 'Pending',
    totalAmount: 15000,
  },
];

export const shopOrders = [
  {
    orderID: 1001,
    orderCode: 'ORD-1001',
    shopName: 'Main Street Poultry',
    shopCode: 'SHP-001',
    status: 'Ordered',
    amount: 5000,
    orderDate: '2026-03-05T10:00:00Z',
    orderDetails: [
      { henType: 'Broiler', birdCount: 50 },
    ],
  },
];

export const deliveries = [
  {
    deliveryId: 501,
    orderId: 1001,
    status: 'Out For Delivery',
    assignedVehicleId: 1,
    driverName: 'John Doe',
  },
];

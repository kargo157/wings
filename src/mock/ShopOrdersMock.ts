import type { Order } from '../types/order';

export const mockShopOrders: Order[] = [
    {
        orderID: '7b8e8f1c-d4a3-4b1d-9c5a-6f2e8d1b3a4c',
        shopName: 'Madurai Chicken Center',
        shopCode: 'MCC001',
        status: 'Processing',
        orderDate: '2025-09-28T08:00:00Z',
        scheduledDeliveryDate: '2025-09-29T10:00:00Z',
        orderDetails: [
            {
                henType: 'boiler',
                birdCount: 101,
            },
            {
                henType: 'lingapuram',
                weightKg: 151,
            },
        ],
    },
    {
        orderID: '9a1b2c3d-4e5f-6g7h-8i9j-0k1l2m3n4o5p',
        shopName: 'Salem Poultry Shop',
        shopCode: 'SPS002',
        status: 'in-transit',
        orderDate: '2025-09-27T09:30:00Z',
        scheduledDeliveryDate: '2025-09-28T14:00:00Z',
        orderDetails: [
            {
                henType: 'boiler',
                weightKg: 202,
            },
        ],
    },
    {
        orderID: '2c3d4e5f-6g7h-8i9j-0k1l-2m3n4o5p6q7r',
        shopName: 'Coimbatore Birds',
        shopCode: 'CB003',
        status: 'delivered',
        orderDate: '2025-09-26T10:15:00Z',
        scheduledDeliveryDate: '2025-09-27T11:30:00Z',
        orderDetails: [
            {
                henType: 'lingapuram',
                birdCount: 73,
            },
            {
                henType: 'boiler',
                weightKg: 203,
            },
        ],
    },
];
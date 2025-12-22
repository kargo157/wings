import type { Order } from '../types/order';

export const mockShopOrders: Order[] = [
    {
        orderID: 'GF001-1',
        shopName: 'Fresh Market',
        shopCode: 'SH001',
        status: 'Delivered',
        orderDate: '2025-12-18T08:00:00Z',
        scheduledDeliveryDate: '2025-12-19T10:00:00Z',
        assignedVehicleId: 'v001-uuid-1234',
        orderDetails: [
            {
                henType: 'boiler',
                birdCount: 150,
            },
            {
                henType: 'lingapuram',
                weightKg: 200,
            },
        ],
        deliveryData: {
            henDeliveries: [
                {
                    henType: 'broiler',
                    quantity: 150,
                    totalWeightKg: 450,
                },
                {
                    henType: 'layer',
                    quantity: 0,
                    totalWeightKg: 0,
                },
                {
                    henType: 'countryHen',
                    quantity: 0,
                    totalWeightKg: 0,
                },
            ],
            amountReceived: 15000,
            paymentMethod: 'Cash',
            deliveryDate: '2025-12-19T10:30:00Z',
        },
    },
    {
        orderID: 'CP002-1',
        shopName: 'Super Mart',
        shopCode: 'SH002',
        status: 'Delivered',
        orderDate: '2025-12-18T09:30:00Z',
        scheduledDeliveryDate: '2025-12-19T14:00:00Z',
        orderDetails: [
            {
                henType: 'boiler',
                birdCount: 200,
            },
        ],
        assignedVehicleId: 'v001-uuid-1234',
        deliveryData: {
            henDeliveries: [
                {
                    henType: 'broiler',
                    quantity: 200,
                    totalWeightKg: 600,
                },
                {
                    henType: 'layer',
                    quantity: 100,
                    totalWeightKg: 250,
                },
                {
                    henType: 'countryHen',
                    quantity: 50,
                    totalWeightKg: 200,
                },
            ],
            amountReceived: 25000,
            paymentMethod: 'Bank Transfer',
            deliveryDate: '2025-12-19T14:00:00Z',
        },
    },
    {
        orderID: 'MCC001-1',
        shopName: 'City Grocers',
        shopCode: 'SH003',
        status: 'Delivered',
        orderDate: '2025-09-28T08:00:00Z',
        scheduledDeliveryDate: '2025-09-29T10:00:00Z',
        assignedVehicleId: 'v003-uuid-9012',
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
        deliveryData: {
            henDeliveries: [
                {
                    henType: 'broiler',
                    quantity: 101,
                    totalWeightKg: 303,
                },
                {
                    henType: 'layer',
                    quantity: 75,
                    totalWeightKg: 225,
                },
                {
                    henType: 'countryHen',
                    quantity: 0,
                    totalWeightKg: 0,
                },
            ],
            amountReceived: 18500,
            paymentMethod: 'Online',
            deliveryDate: '2025-09-29T10:15:00Z',
        },
    },
    {
        orderID: 'SPS4-1',
        shopName: 'Corner Store',
        shopCode: 'SH004',
        status: 'In Progress',
        orderDate: '2025-09-27T09:30:00Z',
        scheduledDeliveryDate: '2025-09-28T14:00:00Z',
        assignedVehicleId: 'v004-uuid-3456',
        orderDetails: [
            {
                henType: 'boiler',
                weightKg: 202,
            },
        ],
        deliveryData: {
            henDeliveries: [],
            amountReceived: 0,
            paymentMethod: '',
            deliveryDate: '',
        },
    },
    {
        orderID: 'CB003-1',
        shopName: 'Express Mart',
        shopCode: 'SH005',
        status: 'In Progress',
        orderDate: '2025-09-26T10:15:00Z',
        assignedVehicleId: 'v005-uuid-7890',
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
        deliveryData: {
            henDeliveries: [],
            amountReceived: 0,
            paymentMethod: '',
            deliveryDate: '',
        },
    },
];
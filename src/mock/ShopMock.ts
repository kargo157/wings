import type { Shop } from '../types/shop';

export const shopMockData: Shop[] = [
    {
        code: 'SH001',
        name: 'Fresh Market',
        owner: 'John Doe',
        phoneNumber: '+1-555-0123',
        location: '123 Main St, New York',
        status: 'active',
    },
    {
        code: 'SH002',
        name: 'Super Mart',
        owner: 'Jane Smith',
        phoneNumber: '+1-555-0124',
        location: '456 Oak Ave, Los Angeles',
        status: 'active',
    },
    {
        code: 'SH003',
        name: 'City Grocers',
        owner: 'Mike Johnson',
        phoneNumber: '+1-555-0125',
        location: '789 Pine Rd, Chicago',
        status: 'inactive',
    },
    {
        code: 'SH004',
        name: 'Corner Store',
        owner: 'Sarah Wilson',
        phoneNumber: '+1-555-0126',
        location: '321 Elm St, Houston',
        status: 'suspended',
    },
    {
        code: 'SH005',
        name: 'Express Mart',
        owner: 'David Brown',
        phoneNumber: '+1-555-0127',
        location: '654 Maple Dr, Miami',
        status: 'pending',
    },
];
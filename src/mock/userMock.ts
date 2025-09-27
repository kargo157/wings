export interface User {
    userid: string;
    firstName: string;
    lastName: string;
    fullName?: string;
    email: string;
    phone?: string;
    role: 'admin' | 'maintainer' | 'driver';
    status: 'active' | 'inactive' | 'suspended' | 'pending';
}

export const mockUsers: User[] = [
    {
        userid: '1',
        firstName: 'John',
        lastName: 'Doe',
        fullName: 'John Doe',
        email: 'john.doe@example.com',
        phone: '+1 (555) 123-4567',
        role: 'admin',
        status: 'active',
    },
    {
        userid: '2',
        firstName: 'Jane',
        lastName: 'Smith',
        fullName: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1 (555) 234-5678',
        role: 'maintainer',
        status: 'active',
    },
    {
        userid: '3',
        firstName: 'Michael',
        lastName: 'Johnson',
        fullName: 'Michael Johnson',
        email: 'michael.j@example.com',
        phone: '+1 (555) 345-6789',
        role: 'driver',
        status: 'inactive',
    },
    {
        userid: '4',
        firstName: 'Sarah',
        lastName: 'Wilson',
        fullName: 'Sarah Wilson',
        email: 'sarah.w@example.com',
        phone: '+1 (555) 456-7890',
        role: 'maintainer',
        status: 'active',
    },
    {
        userid: '5',
        firstName: 'David',
        lastName: 'Brown',
        fullName: 'David Brown',
        email: 'david.b@example.com',
        role: 'driver',
        status: 'suspended',
    },
    {
        userid: '6',
        firstName: 'Emily',
        lastName: 'Taylor',
        fullName: 'Emily Taylor',
        email: 'emily.t@example.com',
        phone: '+1 (555) 567-8901',
        role: 'driver',
        status: 'pending',
    },
    {
        userid: '7',
        firstName: 'James',
        lastName: 'Anderson',
        fullName: 'James Anderson',
        email: 'james.a@example.com',
        phone: '+1 (555) 678-9012',
        role: 'maintainer',
        status: 'active',
    },
    {
        userid: '8',
        firstName: 'Lisa',
        lastName: 'Martinez',
        fullName: 'Lisa Martinez',
        email: 'lisa.m@example.com',
        role: 'driver',
        status: 'active',
    },
    {
        userid: '9',
        firstName: 'Robert',
        lastName: 'Garcia',
        fullName: 'Robert Garcia',
        email: 'robert.g@example.com',
        phone: '+1 (555) 789-0123',
        role: 'admin',
        status: 'inactive',
    },
    {
        userid: '10',
        firstName: 'Maria',
        lastName: 'Rodriguez',
        fullName: 'Maria Rodriguez',
        email: 'maria.r@example.com',
        phone: '+1 (555) 890-1234',
        role: 'maintainer',
        status: 'active',
    },
];
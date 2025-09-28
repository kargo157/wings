export interface User {
    username: string; // required & unique
    firstName: string; // required
    lastName: string; // required
    fullName?: string; // optional
    email: string; // required
    phone?: string; // required
    role: 'admin' | 'maintainer' | 'driver'; // required
    status: 'active' | 'inactive' | 'suspended' | 'pending'; // required
}

export const mockUsers: User[] = [
    {
        username: 'john.doe',
        firstName: 'John',
        lastName: 'Doe',
        fullName: 'John Doe',
        email: 'john.doe@example.com',
        phone: '+1 (555) 123-4567',
        role: 'admin',
        status: 'active',
    },
    {
        username: 'jane.smith',
        firstName: 'Jane',
        lastName: 'Smith',
        fullName: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1 (555) 234-5678',
        role: 'maintainer',
        status: 'active',
    },
    {
        username: 'michael.j',
        firstName: 'Michael',
        lastName: 'Johnson',
        fullName: 'Michael Johnson',
        email: 'michael.j@example.com',
        phone: '+1 (555) 345-6789',
        role: 'driver',
        status: 'inactive',
    },
    {
        username: 'sarah.w',
        firstName: 'Sarah',
        lastName: 'Wilson',
        fullName: 'Sarah Wilson',
        email: 'sarah.w@example.com',
        phone: '+1 (555) 456-7890',
        role: 'maintainer',
        status: 'active',
    },
    {
        username: 'david.b',
        firstName: 'David',
        lastName: 'Brown',
        fullName: 'David Brown',
        email: 'david.b@example.com',
        phone: '+1 (555) 999-8888',
        role: 'driver',
        status: 'suspended',
    },
    {
        username: 'emily.t',
        firstName: 'Emily',
        lastName: 'Taylor',
        fullName: 'Emily Taylor',
        email: 'emily.t@example.com',
        phone: '+1 (555) 567-8901',
        role: 'driver',
        status: 'pending',
    },
    {
        username: 'james.a',
        firstName: 'James',
        lastName: 'Anderson',
        fullName: 'James Anderson',
        email: 'james.a@example.com',
        phone: '+1 (555) 678-9012',
        role: 'maintainer',
        status: 'active',
    },
    {
        username: 'lisa.m',
        firstName: 'Lisa',
        lastName: 'Martinez',
        fullName: 'Lisa Martinez',
        email: 'lisa.m@example.com',
        phone: '+1 (555) 777-6666',
        role: 'driver',
        status: 'active',
    },
    {
        username: 'robert.g',
        firstName: 'Robert',
        lastName: 'Garcia',
        fullName: 'Robert Garcia',
        email: 'robert.g@example.com',
        phone: '+1 (555) 789-0123',
        role: 'admin',
        status: 'inactive',
    },
    {
        username: 'maria.r',
        firstName: 'Maria',
        lastName: 'Rodriguez',
        fullName: 'Maria Rodriguez',
        email: 'maria.r@example.com',
        phone: '+1 (555) 890-1234',
        role: 'maintainer',
        status: 'active',
    },
];
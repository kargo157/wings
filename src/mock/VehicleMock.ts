import type { Vehicle } from '../types/vehicle';

export const vehicleMockData: Vehicle[] = [
    {
        vehicleId: 'v001-uuid-1234',
        registrationNumber: 'TN-01-AB-1234',
        vehicleType: 'truck',
        make: 'Tata',
        model: '407',
        henCapacity: 5000,
        status: 'active',
    },
    {
        vehicleId: 'v002-uuid-5678',
        registrationNumber: 'KA-02-CD-5678',
        vehicleType: 'van',
        make: 'Mahindra',
        model: 'Bolero',
        henCapacity: 3000,
        status: 'active',
    },
    {
        vehicleId: 'v003-uuid-9012',
        registrationNumber: 'AP-03-EF-9012',
        vehicleType: 'truck',
        make: 'Ashok Leyland',
        model: '2516',
        henCapacity: 6000,
        status: 'active',
    },
    {
        vehicleId: 'v004-uuid-3456',
        registrationNumber: 'MH-04-GH-3456',
        vehicleType: 'car',
        make: 'Maruti',
        model: 'Eeco',
        henCapacity: 1500,
        status: 'inactive',
    },
    {
        vehicleId: 'v005-uuid-7890',
        registrationNumber: 'TS-05-IJ-7890',
        vehicleType: 'trailer',
        make: 'Wabash',
        model: 'Cargo Trailer',
        henCapacity: 8000,
        status: 'pending',
    },
];

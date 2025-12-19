export interface Vehicle {
    vehicleId: string; // Unique identifier (UUID)
    registrationNumber: string; // Unique vehicle registration number
    vehicleType: 'truck' | 'van' | 'car' | 'trailer'; // Type of vehicle
    make: string; // Vehicle manufacturer (e.g., Ford, Tata)
    model: string; // Vehicle model (e.g., F-150, 407)
    henCapacity: number; // Capacity to carry hens (in units)
    status: 'active' | 'inactive' | 'suspended' | 'pending'; // Current status
}

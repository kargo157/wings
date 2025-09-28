export interface Poultry {
    poultry_id: string;
    name: string;
    location: string;
    owner: string;
    pointOfContactName: string;
    pointOfContactPhone: string;
    phone?: string;
    status: 'active' | 'inactive' | 'suspended' | 'pending';
}
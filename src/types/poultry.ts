export interface Poultry {
    code: string; // required & unique 
    name: string; // required 
    location: string; // required 
    owner: string; // required 
    pointOfContactName: string; // required 
    pointOfContactPhone: string; // required 
    phone?: string; // optional 
    status: 'active' | 'inactive' | 'suspended' | 'pending'; // required 
}
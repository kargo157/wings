export interface Shop {
    code: string;
    name: string;
    owner: string;
    phoneNumber: string;
    location: string;
    status: 'active' | 'inactive' | 'suspended' | 'pending';
}
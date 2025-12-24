export interface HenType {
    code: 'broiler' | 'layer' | 'countryHen';
    name: string;
    description: string;
}

export interface HenDelivery {
    henType: 'broiler' | 'layer' | 'countryHen';
    quantity: number;
    totalWeightKg: number;
}

export interface Delivery {
    orderID: string;
    shopName: string;
    vehicleId?: string;
    vehicleRegistration?: string;
    henDeliveries: HenDelivery[];
    amountReceived: number;
    paymentMethod: 'Cash' | 'Bank Transfer' | 'Online' | 'Credit/Pending';
    deliveryDate: string;
    status: 'In Progress' | 'Delivered' | 'Cancelled';
}

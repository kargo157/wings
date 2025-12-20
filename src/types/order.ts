export interface OrderDetails {
    henType: 'boiler' | 'lingapuram';
    birdCount?: number;
    weightKg?: number;
}

export interface Order {
    orderID: string;
    shopName: string;
    shopCode: string;
    status: 'In Progress' | 'In Transit' | 'Delivered' | 'Cancelled';
    orderDate: string;
    scheduledDeliveryDate: string;
    orderDetails: OrderDetails[];
    assignedVehicleId?: string;
    deliveryData?: DeliveryEntry;
}

export interface HenDelivery {
    henType: 'broiler' | 'layer' | 'countryHen';
    quantity: number;
    totalWeightKg: number;
}

export interface DeliveryEntry {
    deliveryID?: string;
    henDeliveries: HenDelivery[];
    amountReceived: number;
    paymentMethod: 'Cash' | 'Bank Transfer' | 'Online' | 'Credit/Pending';
    deliveryDate?: string;
}
export interface OrderDetails {
    henType: 'boiler' | 'lingapuram';
    birdCount?: number;
    weightKg?: number;
}

export interface Order {
    orderID: string;
    shopName: string;
    shopCode: string;
    status: 'Processing' | 'in-transit' | 'delivered' | 'cancelled';
    orderDate: string;
    scheduledDeliveryDate: string;
    orderDetails: OrderDetails[];
}
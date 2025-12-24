import { type FC, useMemo } from 'react';
import {
    Box,
} from '@mui/material';
import type { Delivery } from '../../types/delivery';
import { mockShopOrders } from '../../mock/ShopOrdersMock';
import DeliveryList from './DeliveryList';

const DeliveryDetails: FC = () => {
    // Extract deliveries from shop orders that have delivery data
    const deliveries = useMemo<Delivery[]>(() => mockShopOrders
        .map((order) => ({
            orderID: order.orderID,
            shopName: order.shopName,
            vehicleId: order.assignedVehicleId,
            henDeliveries: order.deliveryData!.henDeliveries || [],
            amountReceived: order.deliveryData!.amountReceived,
            paymentMethod: order.deliveryData!.paymentMethod as 'Cash' | 'Bank Transfer' | 'Online' | 'Credit/Pending',
            deliveryDate: order.deliveryData!.deliveryDate!,
            status: order.status as 'In Progress' | 'Delivered' | 'Cancelled',
        })), []);

    return (
        <Box sx={{ width: '100%' }}>
            <DeliveryList deliveries={deliveries} />
        </Box>
    );
};

export default DeliveryDetails;

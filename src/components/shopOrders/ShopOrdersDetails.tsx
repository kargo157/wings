import React, { useState } from 'react';
import {
    Box,
} from '@mui/material';
import type { Order } from '../../types/order';
import { mockShopOrders } from '../../mock/ShopOrdersMock';
import ShopOrdersList from './ShopOrdersList';

const ShopOrdersDetails: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>(mockShopOrders);

    const handleAddOrder = (newOrder: Order) => {
        setOrders((prev) => [...prev, newOrder]);
    };

    const handleEditOrder = (updatedOrder: Order) => {
        setOrders((prev) =>
            prev.map((order) =>
                order.orderID === updatedOrder.orderID ? updatedOrder : order,
            ),
        );
    };

    const handleDeleteOrder = (orderToDelete: Order) => {
        setOrders((prev) =>
            prev.filter((order) => order.orderID !== orderToDelete.orderID),
        );
    };

    return (
        <Box sx={{ width: '100%' }}>
            <ShopOrdersList
                orders={orders}
                onAddOrder={handleAddOrder}
                onEditOrder={handleEditOrder}
                onDeleteOrder={handleDeleteOrder}
            />
        </Box>
    );
};

export default ShopOrdersDetails;

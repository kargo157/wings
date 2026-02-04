import { type FC } from 'react';
import { Box, CircularProgress, Alert, AlertTitle } from '@mui/material';
import { useGetApiDeliveries } from '../../api/generated/deliveries/deliveries';
import { useGetApiOrders } from '../../api/generated/orders/orders';
import DeliveryList from './DeliveryList';

const DeliveryDetails: FC = () => {
    const {
        data: deliveriesData,
        isLoading: isDeliveriesLoading,
        isError: isDeliveriesError,
        error: deliveriesError
    } = useGetApiDeliveries();

    const {
        data: ordersData,
        isLoading: isOrdersLoading
    } = useGetApiOrders();

    const isLoading = isDeliveriesLoading || isOrdersLoading;

    if (isLoading) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: 400,
                }}
            >
                <CircularProgress />
            </Box>
        );
    }

    if (isDeliveriesError) {
        return (
            <Box sx={{ width: '100%' }}>
                <Alert severity='error'>
                    <AlertTitle>Error Loading Deliveries</AlertTitle>
                    {deliveriesError instanceof Error ? deliveriesError.message : 'Failed to load deliveries'}
                </Alert>
            </Box>
        );
    }

    const deliveries = deliveriesData?.data || [];
    const orders = ordersData?.data || [];

    return (
        <Box sx={{ width: '100%' }}>
            <DeliveryList deliveries={deliveries} orders={orders} />
        </Box>
    );
};

export default DeliveryDetails;

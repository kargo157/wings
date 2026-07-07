import { type FC } from 'react';
import { Box, CircularProgress, Alert, AlertTitle } from '@mui/material';
import { useGetApiDeliveryRoutesByVehicle } from '../../api/generated/delivery-routes/delivery-routes';
import { useGetApiOrders } from '../../api/generated/orders/orders';
import VehicleDeliveryDashboard from './VehicleDeliveryDashboard';

const DeliveryDetails: FC = () => {
    // Always re-fetch the by-vehicle data when the user navigates to this page,
    // and whenever the data becomes stale (30s per query-client config).
    const {
        data: byVehicleData,
        isLoading: isByVehicleLoading,
        isError: isByVehicleError,
        error: byVehicleError,
    } = useGetApiDeliveryRoutesByVehicle({
        query: { refetchOnMount: 'always' },
    });

    const {
        data: ordersData,
        isLoading: isOrdersLoading,
    } = useGetApiOrders(undefined, {
        query: { refetchOnMount: 'always' },
    });

    const isLoading = isByVehicleLoading || isOrdersLoading;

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

    if (isByVehicleError) {
        return (
            <Box sx={{ width: '100%' }}>
                <Alert severity='error'>
                    <AlertTitle>Error Loading Delivery Data</AlertTitle>
                    {byVehicleError instanceof Error
                        ? byVehicleError.message
                        : 'Failed to load delivery data'}
                </Alert>
            </Box>
        );
    }

    const vehicleGroups = (byVehicleData as any)?.data || [];
    const orders = ordersData?.data || [];

    return (
        <Box sx={{ width: '100%' }}>
            <VehicleDeliveryDashboard
                vehicleGroups={vehicleGroups}
                orders={orders}
            />
        </Box>
    );
};

export default DeliveryDetails;

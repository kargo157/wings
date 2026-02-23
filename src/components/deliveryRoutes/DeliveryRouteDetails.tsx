import { type FC } from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';
import { useGetApiDeliveryRoutes, useGetApiDeliveryRoutesAvailableOrders } from '../../api/generated/delivery-routes/delivery-routes';
import { useGetApiPoultryOrders } from '../../api/generated/poultry-orders/poultry-orders';
import DeliveryRouteList from './DeliveryRouteList';

const DeliveryRouteDetails: FC = () => {
    const { data: routesData, isLoading: loadingRoutes, error: routesError } = useGetApiDeliveryRoutes();
    const { data: availableOrdersData, isLoading: loadingAvailableOrders } = useGetApiDeliveryRoutesAvailableOrders();
    const { data: poultryOrdersData, isLoading: loadingPoultryOrders } = useGetApiPoultryOrders();

    if (loadingRoutes || loadingPoultryOrders) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: '50vh',
                }}
            >
                <CircularProgress />
            </Box>
        );
    }

    if (routesError) {
        return (
            <Box sx={{ p: 3 }}>
                <Typography color='error'>
                    Error loading delivery routes. Please try again.
                </Typography>
            </Box>
        );
    }

    const routes = routesData?.data || [];
    const availableOrders = availableOrdersData?.data || [];
    const poultryOrders = poultryOrdersData?.data || [];

    return (
        <Box sx={{ p: 3 }}>
            <DeliveryRouteList
                routes={routes}
                poultryOrders={poultryOrders}
                availableOrders={availableOrders}
                loadingAvailableOrders={loadingAvailableOrders}
            />
        </Box>
    );
};

export default DeliveryRouteDetails;

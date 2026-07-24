import { type FC } from 'react';
import { Box, CircularProgress, Alert, AlertTitle } from '@mui/material';
import { useGetApiPoultryOrders } from '../../api/generated/poultry-orders/poultry-orders';
import PoultryOrderList from './PoultryOrderList';

const PoultryOrdersDetails: FC = () => {
    // Fuel estimate fields (distanceKm, fuelCostPerKm, estimatedFuelCost) now arrive
    // on each order straight from the API — no client-side computation needed.
    const { data, isLoading, isError, error } = useGetApiPoultryOrders();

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

    if (isError) {
        return (
            <Box sx={{ width: '100%' }}>
                <Alert severity='error'>
                    <AlertTitle>Error Loading Poultry Orders</AlertTitle>
                    {error instanceof Error ? error.message : 'Failed to load poultry orders'}
                </Alert>
            </Box>
        );
    }

    const poultryOrders = data?.data ?? [];

    return (
        <Box sx={{ width: '100%' }}>
            <PoultryOrderList poultryOrders={poultryOrders} />
        </Box>
    );
};

export default PoultryOrdersDetails;

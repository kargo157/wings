import type { FC } from 'react';
import {
    Box,
} from '@mui/material';
import DeliveryList from './DeliveryList';

const DeliveryDetails: FC = () => (
        <Box sx={{ width: '100%' }}>
            <DeliveryList />
        </Box>
    );

export default DeliveryDetails;

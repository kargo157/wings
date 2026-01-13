import type { FC } from 'react';
import {
    Box,
} from '@mui/material';
import ShopOrdersList from './ShopOrdersList';

const ShopOrdersDetails: FC = () => (
        <Box sx={{ width: '100%' }}>
            <ShopOrdersList />
        </Box>
    );

export default ShopOrdersDetails;

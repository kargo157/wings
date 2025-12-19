import React from 'react';
import ShopOrdersDetails from '../components/shopOrders/ShopOrdersDetails';
import { Container, Typography } from '@mui/material';

const ShopOrders: React.FC = () => (
    <Container maxWidth='xl'>
        <Typography variant='h4' component='h1' gutterBottom sx={{ my: 3 }}>
            Shop Orders
        </Typography>
        <ShopOrdersDetails />
    </Container>
);

export default ShopOrders;
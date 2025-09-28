import React from 'react';
import ShopOrdersList from '../components/shopOrders/ShopOrdersList';
import { Container, Typography } from '@mui/material';

const ShopOrders: React.FC = () => (
    <Container maxWidth='xl'>
        <Typography variant='h4' component='h1' gutterBottom sx={{ my: 3 }}>
            Shop Orders
        </Typography>
        <ShopOrdersList />
    </Container>
);

export default ShopOrders;
import React from 'react';
import ShopList from '../components/shop/ShopList';
import { Container, Typography } from '@mui/material';

const Shops: React.FC = () => (
    <Container maxWidth='xl'>
        <Typography variant='h4' component='h1' gutterBottom sx={{ my: 3 }}>
            Shops
        </Typography>
        <ShopList />
    </Container>
);

export default Shops;
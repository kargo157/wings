import React from 'react';
import { Container, Typography } from '@mui/material';
import PoultryList from '../components/poultry/PoultryList';

const Poultry: React.FC = () => (
    <Container maxWidth='xl'>
        <Typography variant='h4' component='h1' gutterBottom sx={{ my: 3 }}>
            Poultry
        </Typography>
        <PoultryList />
    </Container>
);

export default Poultry;
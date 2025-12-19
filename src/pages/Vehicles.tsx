import React from 'react';
import VehiclesDetails from '../components/vehicles/VehiclesDetails';
import { Container, Typography } from '@mui/material';

const Vehicles: React.FC = () => (
    <Container maxWidth='xl'>
        <Typography variant='h4' component='h1' gutterBottom sx={{ my: 3 }}>
            Vehicles
        </Typography>
        <VehiclesDetails />
    </Container>
);

export default Vehicles;

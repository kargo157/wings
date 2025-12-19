import VehiclesDetails from '../components/vehicles/VehiclesDetails';
import { Container, Typography } from '@mui/material';

const Vehicles = () => (
    <Container maxWidth='xl'>
        <Typography variant='h4' component='h1' gutterBottom sx={{ my: 3 }}>
            Vehicles
        </Typography>
        <VehiclesDetails />
    </Container>
);

export default Vehicles;

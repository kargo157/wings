import DeliveryDetails from '../components/deliveries/DeliveryDetails';
import { Container, Typography } from '@mui/material';

const Delivery = () => (
    <Container maxWidth='xl'>
        <Typography variant='h4' component='h1' gutterBottom sx={{ my: 3 }}>
            Delivery Management
        </Typography>
        <DeliveryDetails />
    </Container>
);

export default Delivery;

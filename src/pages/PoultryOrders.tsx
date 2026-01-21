import PoultryOrdersDetails from '../components/poultryorders/PoultryOrdersDetails';
import { Container, Typography } from '@mui/material';

const PoultryOrders = () => (
    <Container maxWidth='xl'>
        <Typography variant='h4' component='h1' gutterBottom sx={{ my: 3 }}>
            Poultry Orders
        </Typography>
        <PoultryOrdersDetails />
    </Container>
);

export default PoultryOrders;

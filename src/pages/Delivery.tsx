import DeliveryList from '../components/deliveries/DeliveryList';
import { Box } from '@mui/material';

const Delivery = () => (
    <Box sx={{ width: '100%', minHeight: '100vh', bgcolor: '#0B0F19' }}>
        <DeliveryList />
    </Box>
);

export default Delivery;

import { Box, Container, Typography } from '@mui/material';
import DeliveryLineItemList from '../components/deliveryLineItems/DeliveryLineItemList';

export default function DeliveryLineItems() {
    return (
        <Container maxWidth='xl' sx={{ mt: 4, mb: 4 }}>
            <Box sx={{ mb: 3 }}>
                <Typography variant='h4' component='h1' gutterBottom>
                    Delivery Line Items
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                    Manage individual delivery stops within delivery routes
                </Typography>
            </Box>
            <DeliveryLineItemList />
        </Container>
    );
}

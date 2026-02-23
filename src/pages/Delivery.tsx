import DeliveryDetails from '../components/deliveries/DeliveryDetails';
import { Container, Typography, Box, Chip } from '@mui/material';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';

const Delivery = () => (
    <Container maxWidth='xl'>
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                my: 3,
                pb: 2,
                borderBottom: '1px solid',
                borderColor: 'divider',
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                }}
            >
                <LocalShippingIcon />
            </Box>
            <Box>
                <Typography variant='h4' component='h1' fontWeight={700} lineHeight={1.2}>
                    Delivery Management
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                    Track vehicle routes and shop deliveries in real-time
                </Typography>
            </Box>
            <Chip
                label='Live'
                color='success'
                size='small'
                sx={{ ml: 'auto', fontWeight: 700 }}
            />
        </Box>
        <DeliveryDetails />
    </Container>
);

export default Delivery;

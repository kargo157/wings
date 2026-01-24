import { Box, Container, Typography } from '@mui/material';
import HenTypeList from '../components/henTypes/HenTypeList';

export default function HenTypes() {
    return (
        <Container maxWidth='xl' sx={{ mt: 4, mb: 4 }}>
            <Box sx={{ mb: 3 }}>
                <Typography variant='h4' component='h1' gutterBottom>
                    Hen Types
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                    Manage poultry breed catalog and hen type classifications
                </Typography>
            </Box>
            <HenTypeList />
        </Container>
    );
}

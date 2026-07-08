import { Box, Button, Typography } from '@mui/material';
import { Link } from 'react-router-dom';

export default function NotFound() {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 2, textAlign: 'center', p: 3 }}>
            <Typography variant='h2' sx={{ fontWeight: 800 }}>404</Typography>
            <Typography variant='h6' color='text.secondary'>
                This page doesn&apos;t exist.
            </Typography>
            <Button component={Link} to='/dashboard' variant='contained'>
                Back to Dashboard
            </Button>
        </Box>
    );
}

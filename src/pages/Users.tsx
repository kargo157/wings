import React from 'react';
import UsersDetails from '../components/user/UsersDetails';
import { Container, Typography } from '@mui/material';

const Users: React.FC = () => (
    <Container maxWidth='xl'>
        <Typography variant='h4' component='h1' gutterBottom sx={{ my: 3 }}>
            Users
        </Typography>
        <UsersDetails />
    </Container>
);

export default Users;
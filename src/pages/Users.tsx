import React from 'react';
import UsersDetails from '../components/user/UsersDetails';
import { Box } from '@mui/material';

const Users: React.FC = () => (
    <Box sx={{ height: '100%', width: '100%' }}>
        <UsersDetails />
    </Box>
);

export default Users;
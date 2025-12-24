import { type FC } from 'react';
import { Box, CircularProgress, Alert, AlertTitle } from '@mui/material';
import { useGetApiUsers } from '../../api/generated/users/users';
import UserList from './UserList';

const UsersDetails: FC = () => {
    const { data, isLoading, isError, error } = useGetApiUsers();

    if (isLoading) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: 400,
                }}
            >
                <CircularProgress />
            </Box>
        );
    }

    if (isError) {
        return (
            <Box sx={{ width: '100%' }}>
                <Alert severity='error'>
                    <AlertTitle>Error Loading Users</AlertTitle>
                    {error instanceof Error ? error.message : 'Failed to load users'}
                </Alert>
            </Box>
        );
    }

    const users = data?.data || [];

    return (
        <Box sx={{ width: '100%' }}>
            <UserList users={users} />
        </Box>
    );
};

export default UsersDetails;
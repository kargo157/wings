import React, { useState } from 'react';
import {
    Box,
    Container,
    Typography,
} from '@mui/material';
import type { User } from '../../mock/userMock';
import { mockUsers } from '../../mock/userMock';
import UserList from './UserList';

const UsersDetails: React.FC = () => {
    const [users, setUsers] = useState<User[]>(mockUsers);

    const handleAddUser = (userData: Omit<User, 'fullName' | 'userid'>) => {
        const newUser: User = {
            ...userData,
            userid: `${Date.now()}`, // Simple ID generation
            fullName: `${userData.firstName} ${userData.lastName}`,
        };
        setUsers((prev) => [...prev, newUser]);
    };

    const handleEditUser = (updatedUser: User) => {
        setUsers((prev) =>
            prev.map((user) =>
                user.userid === updatedUser.userid ? updatedUser : user,
            ),
        );
    };

    const handleDeleteUser = (userToDelete: User) => {
        setUsers((prev) =>
            prev.filter((user) => user.userid !== userToDelete.userid),
        );
    };

    return (
        <Container maxWidth='lg'>
            <Box sx={{ py: 4 }}>
                <Typography variant='h4' component='h1' gutterBottom>
                    Users
                </Typography>
                <UserList
                    users={users}
                    onAddUser={handleAddUser}
                    onEditUser={handleEditUser}
                    onDeleteUser={handleDeleteUser}
                />
            </Box>
        </Container>
    );
};

export default UsersDetails;
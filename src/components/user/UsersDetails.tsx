import React, { useState } from 'react';
import {
    Box,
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
        <Box sx={{ width: '100%' }}>
            <UserList
                users={users}
                onAddUser={handleAddUser}
                onEditUser={handleEditUser}
                onDeleteUser={handleDeleteUser}
            />
        </Box>
    );
};

export default UsersDetails;
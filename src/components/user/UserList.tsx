import React, { useState, useMemo } from 'react';
import {
    Box,
    Button,
    Chip,
    IconButton,
    Tooltip,
} from '@mui/material';
import {
    DataGrid,
    type GridRenderCellParams,
} from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import type { User } from '../../mock/userMock';
import UserForm from './UserForm';
import DeleteUser from './DeleteUser';

const statusColors = {
    active: 'success',
    inactive: 'error',
    suspended: 'warning',
    pending: 'info',
} as const;

const roleColors = {
    admin: 'error',
    maintainer: 'warning',
    driver: 'info',
} as const;

interface UserListProps {
    users: User[];
    onAddUser: (user: Omit<User, 'fullName'>) => void;
    onEditUser: (user: User) => void;
    onDeleteUser: (user: User) => void;
}

const UserList: React.FC<UserListProps> = ({
    users,
    onAddUser,
    onEditUser,
    onDeleteUser,
}) => {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editUser, setEditUser] = useState<User | null>(null);
    const [deleteUser, setDeleteUser] = useState<User | null>(null);

    const handleEdit = (user: User) => {
        setEditUser(user);
    };

    const handleDelete = (user: User) => {
        setDeleteUser(user);
    };

    const columns = useMemo(() => [
        {
            field: 'username',
            headerName: 'Username',
            flex: 1,
            minWidth: 150,
        },
        {
            field: 'fullName',
            headerName: 'Name',
            flex: 1,
            minWidth: 200,
        },
        {
            field: 'email',
            headerName: 'Email',
            flex: 1,
            minWidth: 200,
        },
        {
            field: 'phone',
            headerName: 'Phone',
            flex: 1,
            minWidth: 150,
        },
        {
            field: 'role',
            headerName: 'Role',
            flex: 1,
            minWidth: 120,
            renderCell: (params: GridRenderCellParams<User, string>) => {
                if (!params.value) { return null; }
                return (
                    <Chip
                        label={params.value.charAt(0).toUpperCase() + params.value.slice(1)}
                        color={roleColors[params.value as keyof typeof roleColors]}
                        size='small'
                        variant='outlined'
                    />
                );
            },
        },
        {
            field: 'status',
            headerName: 'Status',
            flex: 1,
            minWidth: 120,
            renderCell: (params: GridRenderCellParams<User, string>) => {
                if (!params.value) { return null; }
                return (
                    <Chip
                        label={params.value.charAt(0).toUpperCase() + params.value.slice(1)}
                        color={statusColors[params.value as keyof typeof statusColors]}
                        size='small'
                    />
                );
            },
        },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 120,
            sortable: false,
            filterable: false,
            renderCell: (params: GridRenderCellParams<User>) => (
                <Box>
                    <Tooltip title='Edit'>
                        <IconButton
                            size='small'
                            onClick={() => handleEdit(params.row)}
                            color='primary'
                        >
                            <EditIcon />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title='Delete'>
                        <IconButton
                            size='small'
                            onClick={() => handleDelete(params.row)}
                            color='error'
                        >
                            <DeleteIcon />
                        </IconButton>
                    </Tooltip>
                </Box>
            ),
        },
    ], []);

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ mb: 2 }}>
                <Button
                    variant='contained'
                    startIcon={<AddIcon />}
                    onClick={() => setIsAddModalOpen(true)}
                >
                    Add User
                </Button>
            </Box>

            <DataGrid
                rows={users}
                columns={columns}
                getRowId={(row: User) => row.username}
                initialState={{
                    pagination: {
                        paginationModel: { pageSize: 10 },
                    },
                }}
                pageSizeOptions={[5, 10, 25]}
                disableRowSelectionOnClick
            />

            <UserForm
                open={isAddModalOpen}
                user={null}
                onClose={() => setIsAddModalOpen(false)}
                onSubmit={onAddUser}
            />

            <UserForm
                open={Boolean(editUser)}
                user={editUser}
                onClose={() => setEditUser(null)}
                onSubmit={(userData) => {
                    if (editUser) {
                        onEditUser({ ...userData, username: editUser.username, fullName: `${userData.firstName} ${userData.lastName}` });
                    }
                }}
            />

            <DeleteUser
                open={Boolean(deleteUser)}
                user={deleteUser}
                onClose={() => setDeleteUser(null)}
                onConfirm={onDeleteUser}
            />
        </Box>
    );
};

export default UserList;
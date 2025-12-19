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
    const [formOpen, setFormOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [isEditing, setIsEditing] = useState(false);

    const handleAddClick = () => {
        setSelectedUser(null);
        setIsEditing(false);
        setFormOpen(true);
    };

    const handleEditClick = (user: User) => {
        setSelectedUser(user);
        setIsEditing(true);
        setFormOpen(true);
    };

    const handleDeleteClick = (user: User) => {
        setSelectedUser(user);
        setDeleteOpen(true);
    };

    const handleFormSubmit = (userData: Omit<User, 'fullName'>) => {
        if (isEditing && selectedUser) {
            onEditUser({ ...userData, username: selectedUser.username, fullName: `${userData.firstName} ${userData.lastName}` });
        } else {
            onAddUser(userData);
        }
        setFormOpen(false);
        setSelectedUser(null);
        setIsEditing(false);
    };

    const handleConfirmDelete = () => {
        if (selectedUser) {
            onDeleteUser(selectedUser);
            setDeleteOpen(false);
            setSelectedUser(null);
        }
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
                            onClick={() => handleEditClick(params.row)}
                            color='primary'
                        >
                            <EditIcon />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title='Delete'>
                        <IconButton
                            size='small'
                            onClick={() => handleDeleteClick(params.row)}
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
                    onClick={handleAddClick}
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
                open={formOpen}
                user={isEditing ? selectedUser : null}
                onClose={() => {
                    setFormOpen(false);
                    setSelectedUser(null);
                    setIsEditing(false);
                }}
                onSubmit={handleFormSubmit}
            />

            <DeleteUser
                open={deleteOpen}
                user={selectedUser}
                onClose={() => {
                    setDeleteOpen(false);
                    setSelectedUser(null);
                }}
                onConfirm={handleConfirmDelete}
            />
        </Box>
    );
};

export default UserList;
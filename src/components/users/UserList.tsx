import { useState, useMemo, type FC } from 'react';
import {
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Divider,
    IconButton,
    Stack,
    Tooltip,
    Typography,
    useMediaQuery,
    useTheme,
    TextField,
    InputAdornment,
} from '@mui/material';
import {
    DataGrid,
    type GridRenderCellParams,
    type GridColDef,
} from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import {
    usePostApiUsers,
    usePutApiUsersId,
    useDeleteApiUsersId,
    getGetApiUsersQueryKey,
} from '../../api/generated/users/users';
import type { User, UserInput } from '../../api/generated/models';
import { useQueryClient } from '@tanstack/react-query';
import UserForm from './UserForm';
import DeleteUser from './DeleteUser';

const statusColors = {
    active: 'success',
    inactive: 'error',
    suspended: 'warning',
} as const;

const roleColors = {
    admin: 'error',
    driver: 'info',
    manager: 'warning',
    user: 'default',
} as const;

interface UserListProps {
    users: User[];
}

const UserList: FC<UserListProps> = ({ users }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const queryClient = useQueryClient();
    const [formOpen, setFormOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    const createMutation = usePostApiUsers({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiUsersQueryKey() });
                setFormOpen(false);
            },
            onError: (error) => {
                console.error('Failed to create user:', error);
            },
        },
    });

    const updateMutation = usePutApiUsersId({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiUsersQueryKey() });
                setFormOpen(false);
                setSelectedUser(null);
                setIsEditing(false);
            },
            onError: (error) => {
                console.error('Failed to update user:', error);
            },
        },
    });

    const deleteMutation = useDeleteApiUsersId({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiUsersQueryKey() });
                setDeleteOpen(false);
                setSelectedUser(null);
            },
            onError: (error) => {
                console.error('Failed to delete user:', error);
            },
        },
    });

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

    const handleFormSubmit = (userData: UserInput) => {
        if (isEditing && selectedUser?.id) {
            updateMutation.mutate({
                id: selectedUser.id,
                data: userData,
            });
        } else {
            createMutation.mutate({
                data: userData,
            });
        }
    };

    const handleConfirmDelete = () => {
        if (selectedUser?.id) {
            deleteMutation.mutate({ id: selectedUser.id });
        }
    };

    const rows = useMemo(() => {
        if (!searchQuery) {return users;}
        const q = searchQuery.toLowerCase();
        return users.filter(u =>
            u.fullName?.toLowerCase().includes(q) ||
            u.username?.toLowerCase().includes(q) ||
            u.email?.toLowerCase().includes(q) ||
            u.role?.toLowerCase().includes(q),
        );
    }, [users, searchQuery]);

    const columns = useMemo<GridColDef[]>(
        () => [
            {
                field: 'id',
                headerName: 'ID',
                width: 80,
            },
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
                    if (!params.value) {
                        return null;
                    }
                    return (
                        <Chip
                            label={params.value.charAt(0).toUpperCase() + params.value.slice(1)}
                            color={
                                roleColors[params.value as keyof typeof roleColors] || 'default'
                            }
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
                    if (!params.value) {
                        return null;
                    }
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
        ],
        [],
    );

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', sm: 'center' },
                flexDirection: { xs: 'column', sm: 'row' },
                gap: { xs: 1.5, sm: 2 },
                mb: 2,
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, flexWrap: 'wrap' }}>
                    <Typography variant='h5' fontWeight={800} sx={{ color: 'text.primary', letterSpacing: -0.5, fontSize: { xs: '1.25rem', sm: '1.5rem' }, whiteSpace: 'nowrap' }}>
                        👥 Users
                    </Typography>
                    <Button
                        variant='contained'
                        startIcon={<AddIcon />}
                        onClick={handleAddClick}
                        disabled={createMutation.isPending}
                        sx={{
                            borderRadius: '10px',
                            height: { xs: 36, sm: 40 },
                            px: { xs: 1.5, sm: 2.5 },
                            fontSize: { xs: '0.75rem', sm: '0.875rem' },
                            fontWeight: 700,
                            textTransform: 'none',
                            boxShadow: '0 2px 8px rgba(99, 102, 241, 0.2)',
                            '&:hover': {
                                boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)',
                            },
                        }}
                    >
                        Add User
                    </Button>
                </Box>
                <TextField
                    size='small'
                    placeholder='Search...'
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    sx={{
                        width: { xs: '100%', sm: 200 },
                        '& .MuiInputBase-root': {
                            height: { xs: 32, sm: 32 },
                            fontSize: '0.875rem',
                            bgcolor: 'action.hover',
                            borderRadius: 2,
                        },
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position='start'>
                                <SearchIcon sx={{ fontSize: { xs: 16, sm: 18 }, color: 'text.secondary' }} />
                            </InputAdornment>
                        ),
                    }}
                />
            </Box>

            {isMobile ? (
                <Stack spacing={1.2}>
                    {rows.map((user) => (
                        <Card key={user.id || user.username} variant='outlined'>
                            <CardContent sx={{ pb: '12px !important' }}>
                                <Stack spacing={1}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                                        <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                                            {user.fullName || user.username}
                                        </Typography>
                                        <Chip
                                            label={user.status ? user.status.charAt(0).toUpperCase() + user.status.slice(1) : 'Unknown'}
                                            color={user.status ? statusColors[user.status as keyof typeof statusColors] : 'default'}
                                            size='small'
                                        />
                                    </Box>
                                    <Typography variant='caption' color='text.secondary'>
                                        @{user.username}
                                    </Typography>
                                    <Divider />
                                    <Typography variant='body2'>
                                        Email: {user.email || '-'}
                                    </Typography>
                                    <Typography variant='body2'>
                                        Phone: {user.phone || '-'}
                                    </Typography>
                                    <Chip
                                        label={user.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Unknown'}
                                        color={user.role ? (roleColors[user.role as keyof typeof roleColors] || 'default') : 'default'}
                                        size='small'
                                        variant='outlined'
                                        sx={{ width: 'fit-content' }}
                                    />
                                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                                        <Tooltip title='Edit'>
                                            <IconButton
                                                size='small'
                                                onClick={() => handleEditClick(user)}
                                                color='primary'
                                            >
                                                <EditIcon />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title='Delete'>
                                            <IconButton
                                                size='small'
                                                onClick={() => handleDeleteClick(user)}
                                                color='error'
                                            >
                                                <DeleteIcon />
                                            </IconButton>
                                        </Tooltip>
                                    </Box>
                                </Stack>
                            </CardContent>
                        </Card>
                    ))}
                </Stack>
            ) : (
                <DataGrid
                    rows={rows}
                    columns={columns}
                    getRowId={(row: User) => row.id || 0}
                    initialState={{
                        pagination: {
                            paginationModel: { pageSize: 10 },
                        },
                    }}
                    pageSizeOptions={[5, 10, 25]}
                    disableRowSelectionOnClick
                />
            )}

            <UserForm
                open={formOpen}
                user={isEditing ? selectedUser : null}
                onClose={() => {
                    setFormOpen(false);
                    setSelectedUser(null);
                    setIsEditing(false);
                }}
                onSubmit={handleFormSubmit}
                isSubmitting={createMutation.isPending || updateMutation.isPending}
            />

            <DeleteUser
                open={deleteOpen}
                user={selectedUser}
                onClose={() => {
                    setDeleteOpen(false);
                    setSelectedUser(null);
                }}
                onConfirm={handleConfirmDelete}
                isDeleting={deleteMutation.isPending}
            />
        </Box>
    );
};

export default UserList;

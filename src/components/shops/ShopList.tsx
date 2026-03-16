import { useState, useMemo } from 'react';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';
import {
    Box,
    Button,
    Chip,
    IconButton,
    Tooltip,
    CircularProgress,
    Alert,
    Card,
    CardContent,
    Stack,
    Typography,
    Divider,
    useMediaQuery,
    useTheme,
    TextField,
    InputAdornment,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useQueryClient } from '@tanstack/react-query';
import { useGetApiShops, getGetApiShopsQueryKey } from '../../api/generated/shops/shops';
import type { Shop } from '../../api/generated/models';
import AddShop from './AddShop';
import EditShop from './EditShop';
import DeleteShop from './DeleteShop';

const statusColors: Record<string, 'success' | 'error' | 'warning' | 'info' | 'default'> = {
    active: 'success',
    inactive: 'error',
    suspended: 'warning',
    pending: 'info',
};

export default function ShopList(): React.ReactElement {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const queryClient = useQueryClient();
    const { data: apiResponse, isLoading, error } = useGetApiShops();
    const shops = apiResponse?.data || [];
    const [openAdd, setOpenAdd] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const handleSuccess = () => {
        queryClient.invalidateQueries({ queryKey: getGetApiShopsQueryKey() });
        setOpenAdd(false);
        setOpenEdit(false);
        setOpenDelete(false);
        setSelectedShop(null);
    };

    const rows = useMemo(() => {
        if (!searchQuery) {return shops;}
        const q = searchQuery.toLowerCase();
        return shops.filter(s =>
            s.name?.toLowerCase().includes(q) ||
            s.code?.toLowerCase().includes(q) ||
            s.owner?.toLowerCase().includes(q) ||
            s.city?.toLowerCase().includes(q) ||
            s.zone?.toLowerCase().includes(q),
        );
    }, [shops, searchQuery]);

    const columns: GridColDef[] = [
        { field: 'code', headerName: 'Code', width: 100 },
        { field: 'name', headerName: 'Name', width: 200 },
        { field: 'owner', headerName: 'Owner', width: 150 },
        { field: 'city', headerName: 'City', width: 130 },
        { field: 'zone', headerName: 'Zone', width: 130 },
        {
            field: 'discountPrice',
            headerName: 'Discount Price',
            width: 140,
            renderCell: (params: GridRenderCellParams<Shop, number>) => {
                const value = Number(params.value ?? 0);
                return value.toFixed(2);
            },
        },
        {
            field: 'additionalPrice',
            headerName: 'Additional Price',
            width: 140,
            renderCell: (params: GridRenderCellParams<Shop, number>) => {
                const value = Number(params.value ?? 0);
                return value.toFixed(2);
            },
        },
        { field: 'choosePrice', headerName: 'Choose Price', width: 130 },
        {
            field: 'status',
            headerName: 'Status',
            flex: 1,
            minWidth: 120,
            renderCell: (params: GridRenderCellParams<Shop, string>) => {
                if (!params.value) { return null; }
                return (
                    <Chip
                        label={params.value ? (params.value.charAt(0).toUpperCase() + params.value.slice(1)) : ''}
                        color={statusColors[params.value as keyof typeof statusColors] || 'default'}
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
            renderCell: (params) => (
                <Box>
                    <Tooltip title='Edit'>
                        <IconButton
                            size='small'
                            onClick={() => {
                                setSelectedShop(params.row);
                                setOpenEdit(true);
                            }}
                            color='primary'
                        >
                            <EditIcon />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title='Delete'>
                        <IconButton
                            size='small'
                            onClick={() => {
                                setSelectedShop(params.row);
                                setOpenDelete(true);
                            }}
                            color='error'
                        >
                            <DeleteIcon />
                        </IconButton>
                    </Tooltip>
                </Box>
            ),
        },
    ];

    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Alert severity='error' sx={{ mb: 2 }}>
                Error loading shops
            </Alert>
        );
    }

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
                        🏪 Shops
                    </Typography>
                    <Button
                        variant='contained'
                        startIcon={<AddIcon />}
                        onClick={() => setOpenAdd(true)}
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
                        Add Shop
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
                    {rows.map((shop) => (
                        <Card key={shop.code} variant='outlined'>
                            <CardContent sx={{ pb: '12px !important' }}>
                                <Stack spacing={1}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                                        <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                                            {shop.name}
                                        </Typography>
                                        <Chip
                                            label={shop.status ? (shop.status.charAt(0).toUpperCase() + shop.status.slice(1)) : ''}
                                            color={shop.status ? (statusColors[shop.status as keyof typeof statusColors] || 'default') : 'default'}
                                            size='small'
                                        />
                                    </Box>
                                    <Typography variant='caption' color='text.secondary'>
                                        Code: {shop.code || '-'}
                                    </Typography>
                                    <Divider />
                                    <Typography variant='body2'>
                                        Owner: {shop.owner || '-'}
                                    </Typography>
                                    <Typography variant='body2'>
                                        City: {shop.city || '-'}
                                    </Typography>
                                    <Typography variant='body2'>
                                        Zone: {shop.zone || '-'}
                                    </Typography>
                                    <Typography variant='body2'>
                                        Choose Price: {shop.choosePrice || '-'}
                                    </Typography>
                                    <Typography variant='body2'>
                                        Additional Price: {shop.additionalPrice ? Number(shop.additionalPrice).toFixed(2) : '-'}
                                    </Typography>
                                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                                        <Tooltip title='Edit'>
                                            <IconButton
                                                size='small'
                                                onClick={() => {
                                                    setSelectedShop(shop);
                                                    setOpenEdit(true);
                                                }}
                                                color='primary'
                                            >
                                                <EditIcon />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title='Delete'>
                                            <IconButton
                                                size='small'
                                                onClick={() => {
                                                    setSelectedShop(shop);
                                                    setOpenDelete(true);
                                                }}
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
                    getRowId={(row) => row.code}
                    initialState={{
                        pagination: {
                            paginationModel: { page: 0, pageSize: 10 },
                        },
                    }}
                    pageSizeOptions={[5, 10]}
                    autoHeight
                />
            )}

            <AddShop
                open={openAdd}
                onClose={() => setOpenAdd(false)}
                onSuccess={handleSuccess}
            />

            {selectedShop && (
                <>
                    <EditShop
                        open={openEdit}
                        onClose={() => {
                            setOpenEdit(false);
                            setSelectedShop(null);
                        }}
                        onSuccess={handleSuccess}
                        shop={selectedShop}
                    />
                    <DeleteShop
                        open={openDelete}
                        onClose={() => {
                            setOpenDelete(false);
                            setSelectedShop(null);
                        }}
                        onSuccess={handleSuccess}
                        shop={selectedShop}
                    />
                </>
            )}
        </Box>
    );
}

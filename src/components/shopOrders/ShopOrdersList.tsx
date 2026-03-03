import { useMemo, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Divider,
    IconButton,
    MenuItem,
    Select,
    Stack,
    Tooltip,
    Typography,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import {
    DataGrid,
    type GridColDef,
    type GridRenderCellParams,
} from '@mui/x-data-grid';
import { Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon, Search as SearchIcon } from '@mui/icons-material';
import { InputAdornment, TextField } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import {
    getGetApiOrdersQueryKey,
    useDeleteApiOrdersId,
    useGetApiOrders,
    usePostApiOrders,
    usePutApiOrdersId,
} from '../../api/generated/orders/orders';
import { useGetApiVehicles } from '../../api/generated/vehicles/vehicles';
import {
    getGetApiPoultryOrdersQueryKey,
    useGetApiPoultryOrders,
} from '../../api/generated/poultry-orders/poultry-orders';
import type { ShopOrderWithRelations, ShopOrderInput } from '../../api/generated/models';
import DeleteShopOrders from './DeleteShopOrders';
import ShopOrdersForm from './ShopOrdersForm';

const statusColors: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
    Ordered: 'info',
    'Out For Delivery': 'warning',
    Delivered: 'success',
    Cancelled: 'error',
    Completed: 'success',
};

export default function ShopOrdersList() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const queryClient = useQueryClient();

    const { data: ordersData, isLoading, isError, error } = useGetApiOrders();
    const { data: vehiclesData } = useGetApiVehicles();
    const { data: poultryOrdersData } = useGetApiPoultryOrders();

    const [formOpen, setFormOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<ShopOrderWithRelations | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const invalidateOrders = () => {
        queryClient.invalidateQueries({ queryKey: getGetApiOrdersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetApiPoultryOrdersQueryKey() });
    };

    const { mutate: addOrder } = usePostApiOrders({
        mutation: {
            onSuccess: invalidateOrders,
        },
    });

    const { mutate: updateOrder } = usePutApiOrdersId({
        mutation: {
            onSuccess: invalidateOrders,
        },
    });

    const { mutate: deleteOrder } = useDeleteApiOrdersId({
        mutation: {
            onSuccess: invalidateOrders,
        },
    });

    const handlePoultryOrderChange = (orderId: string, code: string) => {
        updateOrder({
            id: orderId,
            data: {
                poultryOrderCode: code === '' ? null : code,
            },
        });
    };

    const handleAddClick = () => {
        setSelectedOrder(null);
        setIsEditing(false);
        setFormOpen(true);
    };

    const handleEditClick = (order: ShopOrderWithRelations) => {
        setSelectedOrder(order);
        setIsEditing(true);
        setFormOpen(true);
    };

    const handleDeleteClick = (order: ShopOrderWithRelations) => {
        setSelectedOrder(order);
        setDeleteOpen(true);
    };

    const handleFormSubmit = (orderData: ShopOrderInput) => {
        if (isEditing && selectedOrder?.orderID) {
            updateOrder({
                id: selectedOrder.orderID,
                data: {
                    status: orderData.status,
                    scheduledDeliveryDate: orderData.scheduledDeliveryDate,
                    assignedVehicleId: orderData.assignedVehicleId,
                    poultryOrderCode: orderData.poultryOrderCode,
                },
            });
        } else {
            addOrder({ data: orderData });
        }

        setFormOpen(false);
        setSelectedOrder(null);
        setIsEditing(false);
    };

    const handleConfirmDelete = () => {
        if (selectedOrder?.orderID) {
            deleteOrder({ id: selectedOrder.orderID });
            setDeleteOpen(false);
            setSelectedOrder(null);
        }
    };

    const resolveVehicleLabel = (order: ShopOrderWithRelations): string => {
        if (order.assignedVehicleNo) {
            return order.assignedVehicleNo;
        }

        if (order.assignedVehicleId && vehiclesData?.data) {
            const vehicle = vehiclesData.data.find((v) => v.id === order.assignedVehicleId);
            if (vehicle?.registrationNumber) {
                return vehicle.registrationNumber;
            }
        }

        return '-';
    };

    const columns = useMemo<GridColDef[]>(
        () => [
            { field: 'orderCode', headerName: 'Order Code', width: 220 },
            { field: 'shopName', headerName: 'Shop Name', width: 180 },
            { field: 'shopCode', headerName: 'Shop Code', width: 130 },
            {
                field: 'poultryOrderCode',
                headerName: 'Poultry Order',
                width: 200,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations>) => {
                    const orderId = params.row.orderID;
                    if (!orderId) {
                        return null;
                    }

                    const currentCode = params.value || '';
                    return (
                        <Select
                            value={currentCode || ''}
                            onChange={(event) => handlePoultryOrderChange(orderId, event.target.value)}
                            size='small'
                            sx={{ width: '100%' }}
                            displayEmpty
                        >
                            <MenuItem value=''>
                                <em>None</em>
                            </MenuItem>
                            {poultryOrdersData?.data?.map((po) => (
                                <MenuItem key={po.id} value={po.poultryOrderCode}>
                                    {po.poultryOrderCode}
                                </MenuItem>
                            ))}
                        </Select>
                    );
                },
            },
            {
                field: 'assignedVehicleNo',
                headerName: 'Vehicle',
                width: 180,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations>) => (
                    <Typography variant='body2'>{resolveVehicleLabel(params.row)}</Typography>
                ),
            },
            {
                field: 'status',
                headerName: 'Status',
                width: 150,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations, string>) => {
                    const status = params.row.delivery?.status || params.value;
                    if (!status) {
                        return null;
                    }

                    const color = statusColors[status] || 'default';
                    return <Chip label={status} color={color as 'success' | 'error' | 'warning' | 'info' | 'default'} size='small' />;
                },
            },
            {
                field: 'amount',
                headerName: 'Amount',
                width: 120,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations>) => {
                    const amount = params.value;
                    if (amount === null || amount === undefined) {
                        return '-';
                    }

                    return <Typography variant='body2'>₹{Number(amount).toLocaleString('en-IN')}</Typography>;
                },
            },
            {
                field: 'orderDate',
                headerName: 'Order Date',
                width: 180,
                renderCell: (params: GridRenderCellParams) => {
                    if (!params.value) {
                        return '-';
                    }

                    const date = new Date(params.value as string);
                    return date.toLocaleString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                    });
                },
            },
            {
                field: 'orderDetails',
                headerName: 'Order Details',
                width: 250,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations>) => {
                    const details = params.row.orderDetails;
                    if (!details || details.length === 0) {
                        return '-';
                    }

                    return (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, py: 0.5 }}>
                            {details.map((detail, index) => (
                                <Typography key={`${detail.henType}-${index}`} variant='body2' sx={{ whiteSpace: 'nowrap' }}>
                                    {`${detail.henType}: ${detail.birdCount ? `${detail.birdCount} birds` : `${detail.weightKg} kg`}`}
                                </Typography>
                            ))}
                        </Box>
                    );
                },
            },
            {
                field: 'actions',
                headerName: 'Actions',
                width: 120,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations>) => (
                    <Box>
                        <IconButton onClick={() => handleEditClick(params.row)} color='primary' size='small'>
                            <EditIcon />
                        </IconButton>
                        <IconButton onClick={() => handleDeleteClick(params.row)} color='error' size='small'>
                            <DeleteIcon />
                        </IconButton>
                    </Box>
                ),
            },
        ],
        [poultryOrdersData, vehiclesData],
    );

    const rows = useMemo(() => {
        const data = ordersData?.data || [];
        if (!searchQuery) return data;
        const q = searchQuery.toLowerCase();
        return data.filter(o =>
            o.shopName?.toLowerCase().includes(q) ||
            o.orderCode?.toLowerCase().includes(q) ||
            o.poultryOrderCode?.toLowerCase().includes(q)
        );
    }, [ordersData, searchQuery]);

    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (isError) {
        return (
            <Box sx={{ p: 3 }}>
                <Alert severity='error'>Error loading orders: {(error as Error).message}</Alert>
            </Box>
        );
    }


    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography variant='h5' fontWeight={800} sx={{ color: 'text.primary', letterSpacing: -0.5 }}>
                        📦 Shop Orders
                    </Typography>
                    <TextField
                        size="small"
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        sx={{
                            width: 200,
                            '& .MuiInputBase-root': {
                                height: 32,
                                fontSize: '0.875rem',
                                bgcolor: 'rgba(255,255,255,0.05)',
                                borderRadius: 2,
                            }
                        }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                                </InputAdornment>
                            ),
                        }}
                    />
                </Box>
                <Button variant='contained' size="small" startIcon={<AddIcon />} onClick={handleAddClick} sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}>
                    Add Shop Order
                </Button>
            </Box>

            {isMobile ? (
                <Stack spacing={1.2}>
                    {rows.map((order) => {
                        const status = order.delivery?.status || order.status || 'Ordered';
                        const orderDate = order.orderDate
                            ? new Date(order.orderDate).toLocaleString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                            })
                            : '-';

                        return (
                            <Card key={order.orderID || order.orderCode} variant='outlined'>
                                <CardContent sx={{ pb: '12px !important' }}>
                                    <Stack spacing={1}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                                            <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                                                {order.orderCode || 'Shop Order'}
                                            </Typography>
                                            <Chip
                                                label={status}
                                                color={(statusColors[status] || 'default') as 'success' | 'error' | 'warning' | 'info' | 'default'}
                                                size='small'
                                            />
                                        </Box>
                                        <Typography variant='caption' color='text.secondary'>
                                            {order.shopName || '-'} ({order.shopCode || '-'})
                                        </Typography>
                                        <Divider />
                                        <Typography variant='body2'>Vehicle: {resolveVehicleLabel(order)}</Typography>
                                        <Typography variant='body2'>Amount: {order.amount !== null && order.amount !== undefined ? `₹${Number(order.amount).toLocaleString('en-IN')}` : '-'}</Typography>
                                        <Typography variant='body2'>Order Date: {orderDate}</Typography>

                                        {order.orderID && (
                                            <Select
                                                value={order.poultryOrderCode || ''}
                                                onChange={(event) => handlePoultryOrderChange(order.orderID as string, event.target.value)}
                                                size='small'
                                                displayEmpty
                                                fullWidth
                                            >
                                                <MenuItem value=''>
                                                    <em>Select poultry order</em>
                                                </MenuItem>
                                                {poultryOrdersData?.data?.map((po) => (
                                                    <MenuItem key={po.id} value={po.poultryOrderCode}>
                                                        {po.poultryOrderCode}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        )}

                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                                            <Tooltip title='Edit'>
                                                <IconButton size='small' onClick={() => handleEditClick(order)} color='primary'>
                                                    <EditIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title='Delete'>
                                                <IconButton size='small' onClick={() => handleDeleteClick(order)} color='error'>
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </Card>
                        );
                    })}
                </Stack>
            ) : (
                <DataGrid
                    rows={rows}
                    columns={columns}
                    getRowId={(row) => row.orderID || ''}
                    initialState={{
                        pagination: {
                            paginationModel: {
                                pageSize: 10,
                            },
                        },
                    }}
                    pageSizeOptions={[5, 10, 25]}
                    disableRowSelectionOnClick
                    autoHeight
                />
            )}

            <ShopOrdersForm
                open={formOpen}
                onClose={() => {
                    setFormOpen(false);
                    setSelectedOrder(null);
                    setIsEditing(false);
                }}
                onSubmit={handleFormSubmit}
                initialData={isEditing ? selectedOrder || undefined : undefined}
            />

            <DeleteShopOrders
                open={deleteOpen}
                onClose={() => {
                    setDeleteOpen(false);
                    setSelectedOrder(null);
                }}
                onConfirm={handleConfirmDelete}
                orderID={selectedOrder?.orderID || ''}
            />
        </Box>
    );
}

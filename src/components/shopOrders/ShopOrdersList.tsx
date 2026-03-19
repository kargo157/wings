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
import { Add as AddIcon, CheckCircle as ApproveIcon, Delete as DeleteIcon, Edit as EditIcon, Search as SearchIcon } from '@mui/icons-material';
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
import { useApproveOrder } from '../../api/custom/ordersApi';
import ShopOrdersForm from './ShopOrdersForm';
import { format, parseISO } from 'date-fns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

const statusColors: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
    Approve: 'secondary',
    Ordered: 'info',
    'Out For Delivery': 'warning',
    Delivered: 'success',
    Cancelled: 'error',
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
    const [selectedDate, setSelectedDate] = useState<string | null>(null);

    // Collect unique dates (desc) from all orders
    const allDates = useMemo(() => {
        const data = ordersData?.data || [];
        const dateSet = new Set<string>();
        data.forEach(o => {
            if (o.orderDate) {
                try { dateSet.add(format(parseISO(o.orderDate), 'yyyy-MM-dd')); } catch {}
            }
        });
        return [...dateSet].sort((a, b) => b.localeCompare(a));
    }, [ordersData]);

    // Default to the most recent date
    const activeDate = useMemo(() => {
        if (selectedDate && allDates.includes(selectedDate)) {return selectedDate;}
        return allDates[0] || null;
    }, [selectedDate, allDates]);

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

    const { mutate: approveOrderMutation } = useApproveOrder({ onSuccess: invalidateOrders });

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

    const handleApproveClick = (order: ShopOrderWithRelations) => {
        if (order.orderID) {
            approveOrderMutation(order.orderID);
        }
    };

    const handleFormSubmit = (orderData: ShopOrderInput & { rateId?: number }) => {
        if (isEditing && selectedOrder?.orderID) {
            updateOrder({
                id: selectedOrder.orderID,
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                data: orderData as any,
            });
        } else {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            addOrder({ data: orderData as any });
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
                    const currentCode = params.value || '';
                    if (!currentCode) {return <Typography variant='body2' color='text.disabled'>—</Typography>;}
                    return (
                        <Chip
                            label={currentCode}
                            size='small'
                            variant='outlined'
                            sx={{
                                borderColor: 'primary.main',
                                color: 'primary.light',
                                fontWeight: 700,
                                bgcolor: 'rgba(25, 118, 210, 0.08)',
                            }}
                        />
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
                                <Box key={`${detail.henType}-${index}`} sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                                    <Typography variant='body2' sx={{ fontWeight: 600, fontSize: '0.85rem' }}>
                                        {detail.henType}
                                    </Typography>
                                    <Typography variant='caption' sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
                                        {detail.birdCount ? `${detail.birdCount} birds` : `${detail.weightKg} kg`}
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    );
                },
            },
            {
                field: 'actions',
                headerName: 'Actions',
                width: 160,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations>) => (
                    <Box>
                        {(params.row.status as string) === 'Approve' && (
                            <Tooltip title='Approve Order'>
                                <IconButton onClick={() => handleApproveClick(params.row)} color='secondary' size='small'>
                                    <ApproveIcon />
                                </IconButton>
                            </Tooltip>
                        )}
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
        let data = ordersData?.data || [];
        // Filter by selected date
        if (activeDate) {
            data = data.filter(o => {
                if (!o.orderDate) {return false;}
                try { return format(parseISO(o.orderDate), 'yyyy-MM-dd') === activeDate; } catch { return false; }
            });
        }
        // Filter by search query
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            data = data.filter(o =>
                o.shopName?.toLowerCase().includes(q) ||
                o.orderCode?.toLowerCase().includes(q) ||
                o.poultryOrderCode?.toLowerCase().includes(q),
            );
        }
        return data;
    }, [ordersData, searchQuery, activeDate]);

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
            {/* Title Row with Action Button */}
            <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexDirection: { xs: 'column', sm: 'row' },
                gap: { xs: 2, sm: 3 },
                mb: 3,
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2.5 }, width: { xs: '100%', sm: 'auto' } }}>
                    <Typography
                        variant='h4'
                        sx={{
                            fontWeight: 900,
                            color: 'text.primary',
                            letterSpacing: '-0.02em',
                            display: 'flex',
                            alignItems: 'center',
                            gap: { xs: 0.5, sm: 1.5 },
                            fontSize: { xs: '1.5rem', sm: '2.125rem' },
                            whiteSpace: 'nowrap',
                        }}
                    >
                        <Box component='span' sx={{ fontSize: { xs: '1em', sm: '1.2em' } }}>📦</Box> Shop Orders
                    </Typography>
                    <Button
                        variant='contained'
                        startIcon={<AddIcon />}
                        onClick={handleAddClick}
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
                        New Order
                    </Button>
                </Box>
                <TextField
                    size='small'
                    placeholder='Search orders...'
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    sx={{
                        width: { xs: '100%', sm: 280 },
                        '& .MuiInputBase-root': {
                            height: { xs: 36, sm: 44 },
                            bgcolor: theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.5)' : 'rgba(255, 255, 255, 0.5)',
                            borderRadius: '14px',
                            backdropFilter: 'blur(8px)',
                            border: '1px solid rgba(255, 255, 255, 0.05)',
                        },
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position='start'>
                                <SearchIcon sx={{ fontSize: { xs: 18, sm: 20 }, color: 'text.secondary', ml: 0.5 }} />
                            </InputAdornment>
                        ),
                    }}
                />
            </Box>

            {/* Premium Date Navigation Bar */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, mb: 4, overflowX: 'auto', pb: 1, py: 1, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                        label='Filter by Date'
                        value={activeDate ? parseISO(activeDate) : null}
                        onChange={(date) => {
                            if (date) {
                                try { setSelectedDate(format(date, 'yyyy-MM-dd')); } catch {}
                            }
                        }}
                        slotProps={{
                            textField: {
                                size: 'small',
                                sx: {
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '14px',
                                        height: 44,
                                        bgcolor: theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.5)' : 'rgba(255, 255, 255, 0.5)',
                                        '& fieldset': { border: '1px solid rgba(255, 255, 255, 0.05)' },
                                        width: { xs: 'auto', sm: '180px' },
                                        minWidth: { xs: '120px', sm: '180px' },
                                    },
                                },
                            },
                        }}
                    />
                </LocalizationProvider>
                <Divider orientation='vertical' flexItem sx={{ height: 32, mx: 1, my: 'auto', display: { xs: 'none', sm: 'block' } }} />
                <Stack direction='row' spacing={{ xs: 0.75, sm: 1.5 }}>
                    {allDates.slice(0, 5).map(dateStr => {
                        const isSelected = dateStr === activeDate;
                        const parsed = parseISO(dateStr);
                        return (
                            <Box
                                key={dateStr}
                                onClick={() => setSelectedDate(dateStr)}
                                sx={{
                                    px: { xs: 1.5, sm: 2.5 },
                                    py: { xs: 0.8, sm: 1.2 },
                                    borderRadius: '14px',
                                    border: '1px solid',
                                    borderColor: isSelected ? 'primary.main' : 'rgba(255, 255, 255, 0.03)',
                                    bgcolor: isSelected ? 'rgba(99, 102, 241, 0.15)' : 'rgba(30, 41, 59, 0.3)',
                                    color: isSelected ? 'primary.main' : 'text.secondary',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                    whiteSpace: 'nowrap',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    minWidth: { xs: 65, sm: 80 },
                                    '&:hover': {
                                        bgcolor: isSelected ? 'rgba(99, 102, 241, 0.2)' : 'rgba(30, 41, 59, 0.5)',
                                        transform: 'translateY(-2px)',
                                        boxShadow: isSelected ? '0 10px 15px -3px rgba(99, 102, 241, 0.2)' : 'none',
                                    },
                                }}
                            >
                                <Typography variant='caption' sx={{ fontSize: '0.7rem', textTransform: 'uppercase', opacity: 0.7, fontWeight: 700 }}>
                                    {format(parsed, 'EEE')}
                                </Typography>
                                <Typography variant='body2' sx={{ fontWeight: 800, fontSize: '0.95rem' }}>
                                    {format(parsed, 'MMM d')}
                                </Typography>
                            </Box>
                        );
                    })}
                </Stack>
            </Box>

            {activeDate && (
                <Typography variant='subtitle1' fontWeight='bold' sx={{ color: 'text.primary', mb: 1 }}>
                    {format(parseISO(activeDate), 'MMMM d')} Orders
                </Typography>
            )}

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

                                        {order.poultryOrderCode && (
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Typography variant='caption' color='text.secondary'>Poultry Order:</Typography>
                                                <Typography variant='body2' fontWeight={700} color='primary.main'>
                                                    {order.poultryOrderCode}
                                                </Typography>
                                            </Box>
                                        )}

                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                                            {(order.status as string) === 'Approve' && (
                                                <Tooltip title='Approve Order'>
                                                    <IconButton size='small' onClick={() => handleApproveClick(order)} color='secondary'>
                                                        <ApproveIcon />
                                                    </IconButton>
                                                </Tooltip>
                                            )}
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

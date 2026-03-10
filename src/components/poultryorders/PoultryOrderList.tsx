import { useState, useMemo, type FC } from 'react';
import {
    Box,
    Button,
    Card,
    CardContent,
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
    usePostApiPoultryOrders,
    usePutApiPoultryOrdersId,
    useDeleteApiPoultryOrdersId,
    getGetApiPoultryOrdersQueryKey,
} from '../../api/generated/poultry-orders/poultry-orders';
import type { PoultryOrder, PoultryOrderInput } from '../../api/generated/models';
import { useQueryClient } from '@tanstack/react-query';
import PoultryOrderForm from './PoultryOrderForm';
import DeletePoultryOrder from './DeletePoultryOrder';
import { format, parseISO } from 'date-fns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

interface PoultryOrderListProps {
    poultryOrders: PoultryOrder[];
}

const PoultryOrderList: FC<PoultryOrderListProps> = ({ poultryOrders }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const queryClient = useQueryClient();
    const [formOpen, setFormOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<PoultryOrder | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDate, setSelectedDate] = useState<string | null>(null);

    // Collect unique dates (desc) from all poultry orders
    const allDates = useMemo(() => {
        const dateSet = new Set<string>();
        poultryOrders.forEach(o => {
            if (o.date) {
                try { dateSet.add(format(parseISO(o.date), 'yyyy-MM-dd')); } catch {}
            }
        });
        return [...dateSet].sort((a, b) => b.localeCompare(a));
    }, [poultryOrders]);

    // Default to the most recent date
    const activeDate = useMemo(() => {
        if (selectedDate && allDates.includes(selectedDate)) return selectedDate;
        return allDates[0] || null;
    }, [selectedDate, allDates]);

    const createMutation = usePostApiPoultryOrders({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiPoultryOrdersQueryKey() });
                setFormOpen(false);
            },
            onError: (error) => {
                console.error('Failed to create poultry order:', error);
            },
        },
    });

    const updateMutation = usePutApiPoultryOrdersId({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiPoultryOrdersQueryKey() });
                setFormOpen(false);
                setSelectedOrder(null);
                setIsEditing(false);
            },
            onError: (error) => {
                console.error('Failed to update poultry order:', error);
            },
        },
    });

    const deleteMutation = useDeleteApiPoultryOrdersId({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiPoultryOrdersQueryKey() });
                setDeleteOpen(false);
                setSelectedOrder(null);
            },
            onError: (error) => {
                console.error('Failed to delete poultry order:', error);
            },
        },
    });

    const handleAddClick = () => {
        setSelectedOrder(null);
        setIsEditing(false);
        setFormOpen(true);
    };

    const handleEditClick = (order: PoultryOrder) => {
        setSelectedOrder(order);
        setIsEditing(true);
        setFormOpen(true);
    };

    const handleDeleteClick = (order: PoultryOrder) => {
        setSelectedOrder(order);
        setDeleteOpen(true);
    };

    const handleFormSubmit = (orderData: PoultryOrderInput) => {
        if (isEditing && selectedOrder?.id) {
            updateMutation.mutate({
                id: selectedOrder.id,
                data: orderData,
            });
        } else {
            createMutation.mutate({
                data: orderData,
            });
        }
    };

    const handleConfirmDelete = () => {
        if (selectedOrder?.id) {
            deleteMutation.mutate({ id: selectedOrder.id });
        }
    };

    const rows = useMemo(() => {
        let data = poultryOrders;
        // Filter by selected date
        if (activeDate) {
            data = data.filter(o => {
                if (!o.date) return false;
                try { return format(parseISO(o.date), 'yyyy-MM-dd') === activeDate; } catch { return false; }
            });
        }
        // Filter by search query
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            data = data.filter(o =>
                o.poultryOrderCode?.toLowerCase().includes(q) ||
                o.poultryFarmName?.toLowerCase().includes(q) ||
                o.registrationNumber?.toLowerCase().includes(q)
            );
        }
        return data;
    }, [poultryOrders, searchQuery, activeDate]);

    const columns = useMemo<GridColDef[]>(
        () => [
            {
                field: 'poultryOrderCode',
                headerName: 'Order Code',
                flex: 1,
                minWidth: 150,
            },
            {
                field: 'poultryFarmName',
                headerName: 'Poultry Farm',
                flex: 1,
                minWidth: 180,
            },
            {
                field: 'date',
                headerName: 'Date',
                flex: 1,
                minWidth: 140,
                valueFormatter: (value) => {
                    if (!value) {
                        return '';
                    }
                    const date = new Date(value);
                    const day = date.getDate().toString().padStart(2, '0');
                    const month = date.toLocaleDateString('en-US', { month: 'short' });
                    const year = date.getFullYear().toString().slice(-2);
                    return `${day}/${month}/${year}`;
                },
            },
            {
                field: 'registrationNumber',
                headerName: 'Vehicle',
                width: 140,
                valueFormatter: (value) => value || 'N/A',
            },
            {
                field: 'birds',
                headerName: 'Birds',
                width: 100,
                type: 'number',
            },
            {
                field: 'totalWeight',
                headerName: 'Total Weight (kg)',
                width: 150,
                type: 'number',
                valueFormatter: (value: number | undefined) => value ?? 0,
            },
            {
                field: 'averageBirdWeight',
                headerName: 'Avg Weight (kg)',
                width: 140,
                type: 'number',
                valueFormatter: (value: number | undefined) => value ?? 0,
            },
            {
                field: 'tentativePrice',
                headerName: 'Tentative Price',
                width: 140,
                type: 'number',
                valueFormatter: (value: number | undefined) => (value ? `${value}` : '0'),
            },
            {
                field: 'tentativeAmount',
                headerName: 'Tentative Amount',
                width: 140,
                type: 'number',
                valueFormatter: (value: number | undefined) => (value ? `${value}` : '0'),
            },
            {
                field: 'billingPrice',
                headerName: 'Bill Rate (₹)',
                width: 120,
                type: 'number',
                valueFormatter: (value: number | undefined) => (value ? `${value}` : '0'),
            },
            {
                field: 'billingAmount',
                headerName: 'Total Rev (₹)',
                width: 140,
                type: 'number',
                valueFormatter: (value: number | undefined) => (value ? `${value}` : '0'),
            }, {
                field: 'deliveredWeight',
                headerName: 'Delivered (kg)',
                width: 130,
                type: 'number',
                valueFormatter: (value: number | undefined | null) => value ? value : 'N/A',
            },
            {
                field: 'sinkagePercent',
                headerName: 'Sinkage %',
                width: 120,
                type: 'number',
                valueFormatter: (value: number | undefined | null) => value ? `${value}%` : 'N/A',
            },
            {
                field: 'sinkageAmount',
                headerName: 'Sinkage ₹',
                width: 120,
                type: 'number',
                valueFormatter: (value: number | undefined | null) => value ? `${value}` : 'N/A',
            },
            {
                field: 'difference',
                headerName: 'Gross Diff (₹)',
                width: 140,
                type: 'number',
                valueFormatter: (value: number | undefined) => (value ? `${value}` : '0'),
            },
            {
                field: 'actions',
                headerName: 'Actions',
                width: 120,
                sortable: false,
                filterable: false,
                renderCell: (params: GridRenderCellParams<PoultryOrder>) => (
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
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography variant='h5' fontWeight={800} sx={{ color: 'text.primary', letterSpacing: -0.5 }}>
                        🐓 Poultry Orders
                    </Typography>
                    <Button variant='contained' size="small" startIcon={<AddIcon />} onClick={handleAddClick} sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}>
                        Add Poultry Order
                    </Button>
                </Box>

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
                            bgcolor: 'action.hover',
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

            {/* Date Navigation Bar */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, overflowX: 'auto', pb: 1 }}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                        label="Select Date"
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
                                        color: 'text.primary',
                                        borderRadius: 2,
                                        bgcolor: 'background.paper',
                                        '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
                                        '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                                        width: '180px',
                                    },
                                    '& .MuiInputLabel-root': { color: 'text.secondary', fontSize: '0.85rem' },
                                },
                            },
                        }}
                    />
                </LocalizationProvider>
                <Box sx={{ height: '30px', width: '1px', bgcolor: 'divider', mx: 1 }} />
                {allDates.slice(0, 5).map(dateStr => {
                    const isSelected = dateStr === activeDate;
                    const parsed = parseISO(dateStr);
                    return (
                        <Box
                            key={dateStr}
                            onClick={() => setSelectedDate(dateStr)}
                            sx={{
                                px: 2.5, py: 0.8, borderRadius: 2, border: '1px solid',
                                borderColor: isSelected ? 'primary.main' : 'rgba(255,255,255,0.08)',
                                bgcolor: isSelected ? 'rgba(59,130,246,0.15)' : 'transparent',
                                color: isSelected ? 'primary.contrastText' : 'text.secondary',
                                cursor: 'pointer', transition: 'all 0.2s', whiteSpace: 'nowrap',
                                '&:hover': { bgcolor: 'action.hover', color: 'primary.main' },
                            }}
                        >
                            <Typography variant="body2" fontWeight={isSelected ? 600 : 400} sx={{ fontSize: '0.825rem' }}>
                                {format(parsed, 'MMM d')}
                            </Typography>
                        </Box>
                    );
                })}
            </Box>

            {activeDate && (
                <Typography variant="subtitle1" fontWeight="bold" sx={{ color: 'text.primary', mb: 1 }}>
                    {format(parseISO(activeDate), 'MMMM d')} Poultry Orders
                </Typography>
            )}

            {isMobile ? (
                <Stack spacing={1.2}>
                    {rows.map((order) => {
                        const orderDate = order.date
                            ? new Date(order.date).toLocaleDateString('en-US', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                            })
                            : '-';
                        return (
                            <Card key={order.id || order.poultryOrderCode} variant='outlined'>
                                <CardContent sx={{ pb: '12px !important' }}>
                                    <Stack spacing={1}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                                                {order.poultryOrderCode || 'PO'}
                                            </Typography>
                                            <Typography variant='caption' color='text.secondary'>
                                                {orderDate}
                                            </Typography>
                                        </Box>
                                        <Typography variant='body2' color='text.secondary'>
                                            Farm: {order.poultryFarmName || '-'}
                                        </Typography>
                                        <Divider />
                                        <Typography variant='body2'>
                                            Vehicle: {order.registrationNumber || 'N/A'}
                                        </Typography>
                                        <Typography variant='body2'>
                                            Birds: {order.birds || 0}
                                        </Typography>
                                        <Typography variant='body2'>
                                            Total Weight: {order.totalWeight || 0} kg
                                        </Typography>
                                        <Typography variant='body2'>
                                            Billing Amount: {order.billingAmount || 0}
                                        </Typography>
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                                            <Tooltip title='Edit'>
                                                <IconButton
                                                    size='small'
                                                    onClick={() => handleEditClick(order)}
                                                    color='primary'
                                                >
                                                    <EditIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title='Delete'>
                                                <IconButton
                                                    size='small'
                                                    onClick={() => handleDeleteClick(order)}
                                                    color='error'
                                                >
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
                <Card sx={{ overflow: 'hidden' }}>
                    <DataGrid
                        rows={rows}
                        columns={columns}
                        getRowId={(row: PoultryOrder) => row.id || 0}
                        initialState={{
                            pagination: {
                                paginationModel: { pageSize: 15 },
                            },
                        }}
                        pageSizeOptions={[15, 30, 50]}
                    />
                </Card>
            )}

            <PoultryOrderForm
                open={formOpen}
                poultryOrder={isEditing ? selectedOrder : null}
                onClose={() => {
                    setFormOpen(false);
                    setSelectedOrder(null);
                    setIsEditing(false);
                }}
                onSubmit={handleFormSubmit}
                isSubmitting={createMutation.isPending || updateMutation.isPending}
            />

            <DeletePoultryOrder
                open={deleteOpen}
                poultryOrder={selectedOrder}
                onClose={() => {
                    setDeleteOpen(false);
                    setSelectedOrder(null);
                }}
                onConfirm={handleConfirmDelete}
                isDeleting={deleteMutation.isPending}
            />
        </Box>
    );
};

export default PoultryOrderList;

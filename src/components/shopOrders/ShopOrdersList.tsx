import { useCallback, useMemo, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Checkbox,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControl,
    IconButton,
    InputLabel,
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
    type GridRowSelectionModel,
} from '@mui/x-data-grid';
import {
    Add as AddIcon,
    Assignment as AssignmentIcon,
    CheckCircle as ApproveIcon,
    Delete as DeleteIcon,
    Edit as EditIcon,
    FilterList as FilterListIcon,
    Print as PrintIcon,
    Search as SearchIcon,
    WhatsApp as WhatsAppIcon,
} from '@mui/icons-material';
import { InputAdornment, TextField } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import {
    getGetApiOrdersQueryKey,
    useDeleteApiOrdersId,
    useGetApiOrders,
    usePostApiOrders,
    usePutApiOrdersId,
} from '../../api/generated/orders/orders';
import { getEstimationQueryKey } from '../../api/custom/orderEstimationApi';
import { useGetApiVehicles } from '../../api/generated/vehicles/vehicles';
import {
    getGetApiPoultryOrdersQueryKey,
    useGetApiPoultryOrders,
} from '../../api/generated/poultry-orders/poultry-orders';
import { useGetApiShops } from '../../api/generated/shops/shops';
import type { ShopOrderWithRelations, ShopOrderInput, Shop } from '../../api/generated/models';
import { printOrderInvoice, shareOrderOnWhatsApp } from '../../utils/invoiceUtils';
import { exportToCsv } from '../../utils/exportUtils';
import DeleteShopOrders from './DeleteShopOrders';
import { useApproveOrder, useBulkAssignPoultryOrder } from '../../api/custom/ordersApi';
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

// Display labels — 'Approve' is the raw DB status but reads as an action; show it as a state
const statusLabels: Record<string, string> = {
    Approve: 'Pending Approval',
};
const statusLabel = (status: string) => statusLabels[status] || status;

export default function ShopOrdersList() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const queryClient = useQueryClient();

    const { data: ordersData, isLoading, isError, error } = useGetApiOrders();
    const { data: vehiclesData } = useGetApiVehicles();
    const { data: poultryOrdersData } = useGetApiPoultryOrders();
    const { data: shopsData } = useGetApiShops();

    // Form / delete dialog state
    const [formOpen, setFormOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<ShopOrderWithRelations | null>(null);
    const [isEditing, setIsEditing] = useState(false);

    // Search + date filter
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDate, setSelectedDate] = useState<string | null>(null);

    // Zone → City → State hierarchical filters
    const [filterZone, setFilterZone] = useState('');
    const [filterCity, setFilterCity] = useState('');
    const [filterState, setFilterState] = useState('');

    // Bulk selection + bulk assign dialog
    const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>({ type: 'include', ids: new Set() });
    const [bulkAssignOpen, setBulkAssignOpen] = useState(false);
    // One poultry order per hen type — an order spanning several types links to several
    const [bulkPoultryCodes, setBulkPoultryCodes] = useState<string[]>([]);

    // ── Shop lookup map: shopCode → shop (for Zone → City → State filter) ──────
    const shopMap = useMemo(() => {
        const map = new Map<string, { state?: string | null; city?: string | null; zone?: string | null }>();
        (shopsData?.data || []).forEach(s => {
            if (s.code) map.set(s.code, { state: s.state, city: s.city, zone: s.zone });
        });
        return map;
    }, [shopsData]);

    // ── Full shop objects by code (for invoice printing / WhatsApp share) ─────
    const shopByCode = useMemo(() => {
        const map = new Map<string, Shop>();
        (shopsData?.data || []).forEach(s => { if (s.code) map.set(s.code, s); });
        return map;
    }, [shopsData]);

    // ── Reverse-lookup map for upward auto-population ─────────────────────────
    /** city → its zone (for upward fill when city is selected) */
    const cityZoneMap = useMemo(() => {
        const map = new Map<string, string>();
        shopMap.forEach(s => { if (s.city && s.zone) map.set(s.city, s.zone); });
        return map;
    }, [shopMap]);

    // ── Hierarchical filter options: Zone → City → State ──────────────────────
    const availableZones = useMemo(() => {
        const zones = new Set<string>();
        shopMap.forEach(s => { if (s.zone) zones.add(s.zone); });
        return [...zones].sort();
    }, [shopMap]);

    const availableCities = useMemo(() => {
        const cities = new Set<string>();
        shopMap.forEach(s => {
            if (s.city && (!filterZone || s.zone === filterZone)) cities.add(s.city);
        });
        return [...cities].sort();
    }, [shopMap, filterZone]);

    const availableStates = useMemo(() => {
        const states = new Set<string>();
        shopMap.forEach(s => {
            if (
                s.state &&
                (!filterZone || s.zone === filterZone) &&
                (!filterCity || s.city === filterCity)
            ) states.add(s.state);
        });
        return [...states].sort();
    }, [shopMap, filterZone, filterCity]);

    const hasActiveFilters = filterZone || filterCity || filterState;

    const handleClearFilters = () => {
        setFilterZone('');
        setFilterCity('');
        setFilterState('');
    };

    // ── Filter change handlers with cascade + upward auto-population ──────────
    const handleZoneChange = (zone: string) => {
        setFilterZone(zone);
        // "All Zones" → clear children
        if (!zone) { setFilterCity(''); setFilterState(''); }
    };

    const handleCityChange = (city: string) => {
        setFilterCity(city);
        setFilterState(''); // always clear child
        if (city) {
            // Upward fill: auto-set Zone from city
            const zone = cityZoneMap.get(city);
            if (zone) setFilterZone(zone);
        }
        // "All Cities" selected: keep Zone as-is, just clear State (done above)
    };

    const handleStateChange = (state: string) => {
        setFilterState(state);
        // State is the bottom level — no children to cascade
    };

    // ── Dates ──────────────────────────────────────────────────────────────────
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

    const activeDate = useMemo(() => {
        if (selectedDate && allDates.includes(selectedDate)) return selectedDate;
        return allDates[0] || null;
    }, [selectedDate, allDates]);

    // ── Mutations ──────────────────────────────────────────────────────────────
    const invalidateOrders = () => {
        queryClient.invalidateQueries({ queryKey: getGetApiOrdersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetApiPoultryOrdersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getEstimationQueryKey() });
        queryClient.refetchQueries({ queryKey: getEstimationQueryKey() });
    };

    const { mutate: addOrder } = usePostApiOrders({ mutation: { onSuccess: invalidateOrders } });
    const { mutate: updateOrder } = usePutApiOrdersId({ mutation: { onSuccess: invalidateOrders } });
    const { mutate: deleteOrder } = useDeleteApiOrdersId({ mutation: { onSuccess: invalidateOrders } });
    const { mutate: approveOrderMutation } = useApproveOrder({ onSuccess: invalidateOrders });
    const { mutate: bulkAssign, isPending: isBulkAssigning } = useBulkAssignPoultryOrder({
        onSuccess: () => {
            invalidateOrders();
            setBulkAssignOpen(false);
            setBulkPoultryCodes([]);
            setRowSelectionModel({ type: 'include', ids: new Set() });
        },
    });

    // ── Handlers ───────────────────────────────────────────────────────────────
    const handleAddClick = () => { setSelectedOrder(null); setIsEditing(false); setFormOpen(true); };
    const handleEditClick = (order: ShopOrderWithRelations) => { setSelectedOrder(order); setIsEditing(true); setFormOpen(true); };
    const handleDeleteClick = (order: ShopOrderWithRelations) => { setSelectedOrder(order); setDeleteOpen(true); };
    const handleApproveClick = (order: ShopOrderWithRelations) => { if (order.orderID) approveOrderMutation(order.orderID); };

    const handleFormSubmit = (orderData: ShopOrderInput & { rateId?: number }) => {
        if (isEditing && selectedOrder?.orderID) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            updateOrder({ id: selectedOrder.orderID, data: orderData as any });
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

    /**
     * Inline poultry order assignment for a single row.
     *
     * A poultry order carries one hen type, so an order containing several hen
     * types draws from one poultry order per type. The first code stays primary
     * and supplies the vehicle and driver.
     */
    const handleInlinePoultryAssign = (orderId: string, poultryOrderCodes: string[]) => {
        updateOrder({ id: orderId, data: { poultryOrderCodes } });
    };

    /** Every poultry order linked to a row, tolerating the legacy single code */
    const linkedCodes = (order: ShopOrderWithRelations): string[] => {
        const codes = order.poultryOrderCodes;
        if (codes && codes.length > 0) {
            return codes;
        }
        return order.poultryOrderCode ? [order.poultryOrderCode] : [];
    };

    /** Confirm bulk assignment */
    const handleBulkAssign = () => {
        bulkAssign({
            orderIds: [...rowSelectionModel.ids] as string[],
            poultryOrderCodes: bulkPoultryCodes,
        });
    };

    const resolveVehicleLabel = (order: ShopOrderWithRelations): string => {
        if (order.assignedVehicleNo) return order.assignedVehicleNo;
        if (order.assignedVehicleId && vehiclesData?.data) {
            const v = vehiclesData.data.find(v => v.id === order.assignedVehicleId);
            if (v?.registrationNumber) return v.registrationNumber;
        }
        return '-';
    };

    // ── Poultry order list (for dropdowns) ────────────────────────────────────
    const allPoultryOrders = useMemo(
        () => (poultryOrdersData?.data || []).filter(po => po.poultryOrderCode),
        [poultryOrdersData],
    );

    const getPoultryOrdersForDate = useCallback((targetDate?: string | null) => {
        if (!targetDate) return allPoultryOrders;
        try {
            const formattedTarget = targetDate.includes('T') ? format(parseISO(targetDate), 'yyyy-MM-dd') : targetDate;
            return allPoultryOrders.filter(po => {
                if (!po.date) return true;
                return format(parseISO(po.date), 'yyyy-MM-dd') === formattedTarget;
            });
        } catch {
            return allPoultryOrders;
        }
    }, [allPoultryOrders]);

    // ── Filtered rows ──────────────────────────────────────────────────────────
    const rows = useMemo(() => {
        let data = ordersData?.data || [];

        // Date filter
        if (activeDate) {
            data = data.filter(o => {
                if (!o.orderDate) return false;
                try { return format(parseISO(o.orderDate), 'yyyy-MM-dd') === activeDate; } catch { return false; }
            });
        }

        // Search filter
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            data = data.filter(o =>
                o.shopName?.toLowerCase().includes(q) ||
                o.orderCode?.toLowerCase().includes(q) ||
                linkedCodes(o).some(c => c.toLowerCase().includes(q)),
            );
        }

        // Zone → City → State hierarchical filter (look up shop by shopCode)
        if (filterZone || filterCity || filterState) {
            data = data.filter(o => {
                const shop = o.shopCode ? shopMap.get(o.shopCode) : undefined;
                if (!shop) return false;
                if (filterZone && shop.zone !== filterZone) return false;
                if (filterCity && shop.city !== filterCity) return false;
                if (filterState && shop.state !== filterState) return false;
                return true;
            });
        }

        return data;
    }, [ordersData, searchQuery, activeDate, filterZone, filterCity, filterState, shopMap]);

    // ── Columns ────────────────────────────────────────────────────────────────
    const columns = useMemo<GridColDef[]>(
        () => [
            { field: 'orderCode', headerName: 'Order Code', width: 220 },
            { field: 'shopName', headerName: 'Shop Name', width: 180 },
            { field: 'shopCode', headerName: 'Shop Code', width: 130 },
            {
                field: 'poultryOrderCode',
                headerName: 'Poultry Order',
                width: 230,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations>) => {
                    const currentCodes = linkedCodes(params.row);
                    const isApprove = (params.row.status as string) === 'Approve';
                    return (
                        <Box onClick={e => e.stopPropagation()} sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                            <Tooltip title={isApprove ? 'Approve the order before assigning a Poultry Order' : ''} disableHoverListener={!isApprove}>
                            <Select
                                size='small'
                                multiple
                                value={currentCodes}
                                displayEmpty
                                variant='outlined'
                                disabled={isApprove}
                                onChange={e => handleInlinePoultryAssign(
                                    params.row.orderID || '',
                                    (typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value).filter(Boolean),
                                )}
                                sx={{
                                    width: '100%',
                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: currentCodes.length ? 'primary.main' : 'divider' },
                                    '& .MuiSelect-select': { py: 0.5, px: 1 },
                                    borderRadius: '8px',
                                    fontSize: '0.8rem',
                                    bgcolor: currentCodes.length ? 'rgba(25, 118, 210, 0.06)' : 'transparent',
                                }}
                                renderValue={val => {
                                    const codes = val as string[];
                                    if (codes.length === 0) {
                                        return (
                                            <Typography variant='body2' color='text.disabled' sx={{ fontSize: '0.8rem' }}>
                                                {isApprove ? '— Pending Approval —' : '— Assign —'}
                                            </Typography>
                                        );
                                    }
                                    return (
                                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'nowrap', overflow: 'hidden' }}>
                                            <Typography variant='body2' noWrap sx={{ fontWeight: 700, color: 'primary.light', fontSize: '0.8rem' }}>
                                                {codes[0]}
                                            </Typography>
                                            {codes.length > 1 && (
                                                <Chip
                                                    size='small'
                                                    label={`+${codes.length - 1}`}
                                                    sx={{ height: 18, fontSize: '0.68rem', fontWeight: 700 }}
                                                />
                                            )}
                                        </Box>
                                    );
                                }}
                            >
                                {getPoultryOrdersForDate(params.row.orderDate as string).map(po => (
                                    <MenuItem key={po.id} value={po.poultryOrderCode || ''}>
                                        <Checkbox
                                            size='small'
                                            checked={currentCodes.includes(po.poultryOrderCode || '')}
                                            sx={{ p: 0.5, mr: 1 }}
                                        />
                                        <Box>
                                            <Typography variant='body2' fontWeight={700} sx={{ fontSize: '0.8rem' }}>
                                                {po.poultryOrderCode}
                                            </Typography>
                                            {(po.henTypeName || po.poultryFarmName || po.registrationNumber) && (
                                                <Typography variant='caption' color='text.secondary' sx={{ fontSize: '0.72rem' }}>
                                                    {[po.henTypeName, po.poultryFarmName, po.registrationNumber].filter(Boolean).join(' · ')}
                                                </Typography>
                                            )}
                                        </Box>
                                    </MenuItem>
                                ))}
                            </Select>
                            </Tooltip>
                        </Box>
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
                    if (!status) return null;
                    const color = statusColors[status] || 'default';
                    return <Chip label={statusLabel(status)} color={color as 'success' | 'error' | 'warning' | 'info' | 'default'} size='small' />;
                },
            },
            {
                field: 'amount',
                headerName: 'Amount',
                width: 120,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations>) => {
                    const amount = params.value;
                    if (amount === null || amount === undefined) return 'N/A';
                    return <Typography variant='body2'>₹{Number(amount).toLocaleString('en-IN')}</Typography>;
                },
            },
            {
                field: 'orderDate',
                headerName: 'Order Date',
                width: 180,
                renderCell: (params: GridRenderCellParams) => {
                    if (!params.value) return '-';
                    const date = new Date(params.value as string);
                    return date.toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
                },
            },
            {
                field: 'orderDetails',
                headerName: 'Order Details',
                width: 250,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations>) => {
                    const details = params.row.orderDetails;
                    if (!details || details.length === 0) return '-';
                    return (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, py: 0.5 }}>
                            {details.map((detail, index) => (
                                <Box key={`${detail.henType}-${index}`} sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                                    <Typography variant='body2' sx={{ fontWeight: 600, fontSize: '0.85rem' }}>{detail.henType}</Typography>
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
                width: 220,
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
                        <Tooltip title='Print Invoice'>
                            <IconButton
                                onClick={() => printOrderInvoice(params.row, params.row.shopCode ? shopByCode.get(params.row.shopCode) : undefined)}
                                size='small'
                            >
                                <PrintIcon />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title='Share on WhatsApp'>
                            <IconButton
                                onClick={() => shareOrderOnWhatsApp(params.row, params.row.shopCode ? shopByCode.get(params.row.shopCode) : undefined)}
                                color='success'
                                size='small'
                            >
                                <WhatsAppIcon />
                            </IconButton>
                        </Tooltip>
                        <IconButton onClick={() => handleDeleteClick(params.row)} color='error' size='small'>
                            <DeleteIcon />
                        </IconButton>
                    </Box>
                ),
            },
        ],
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [getPoultryOrdersForDate, vehiclesData, shopByCode],
    );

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
            {/* ── Title Row ──────────────────────────────────────────────────────── */}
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
                            '&:hover': { boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)' },
                        }}
                    >
                        New Order
                    </Button>
                    <Button
                        variant='outlined'
                        onClick={() => exportToCsv('shop-orders', rows.map(o => ({
                            orderCode: o.orderCode ?? '',
                            shopCode: o.shopCode ?? '',
                            shopName: o.shopName ?? '',
                            status: (o.status as string) ?? '',
                            orderDate: o.orderDate ? format(parseISO(o.orderDate), 'yyyy-MM-dd') : '',
                            poultryOrderCode: linkedCodes(o).join(' | '),
                            vehicle: o.assignedVehicleNo ?? '',
                            amount: o.amount ?? 0,
                        })), [
                            { key: 'orderCode', label: 'Order Code' },
                            { key: 'shopCode', label: 'Shop Code' },
                            { key: 'shopName', label: 'Shop' },
                            { key: 'status', label: 'Status' },
                            { key: 'orderDate', label: 'Order Date' },
                            { key: 'poultryOrderCode', label: 'Poultry Order' },
                            { key: 'vehicle', label: 'Vehicle' },
                            { key: 'amount', label: 'Amount' },
                        ])}
                        sx={{
                            borderRadius: '10px',
                            height: { xs: 36, sm: 40 },
                            px: { xs: 1.5, sm: 2 },
                            fontSize: { xs: '0.75rem', sm: '0.875rem' },
                            fontWeight: 700,
                            textTransform: 'none',
                        }}
                    >
                        Export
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

            {/* ── Date + Filter combined row ──────────────────────────────────────── */}
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: { xs: 1, sm: 1.5 },
                mb: 3,
                p: 1.5,
                borderRadius: '14px',
                flexWrap: 'wrap',
                bgcolor: theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.4)' : 'rgba(241, 245, 249, 0.8)',
                border: '1px solid',
                borderColor: hasActiveFilters ? 'primary.main' : 'divider',
            }}>
                {/* DatePicker */}
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                        label='Date'
                        value={activeDate ? parseISO(activeDate) : null}
                        onChange={(date) => {
                            if (date) { try { setSelectedDate(format(date, 'yyyy-MM-dd')); } catch {} }
                        }}
                        slotProps={{
                            textField: {
                                size: 'small',
                                sx: {
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '10px',
                                        height: 40,
                                        bgcolor: theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.5)' : 'rgba(255,255,255,0.7)',
                                        width: '150px',
                                    },
                                },
                            },
                        }}
                    />
                </LocalizationProvider>

                {/* Recent date chips */}
                <Stack direction='row' spacing={0.75} sx={{ flexShrink: 0 }}>
                    {allDates.slice(0, 5).map(dateStr => {
                        const isSelected = dateStr === activeDate;
                        const parsed = parseISO(dateStr);
                        return (
                            <Box
                                key={dateStr}
                                onClick={() => setSelectedDate(dateStr)}
                                sx={{
                                    px: 1.5, py: 0.6,
                                    borderRadius: '10px',
                                    border: '1px solid',
                                    borderColor: isSelected ? 'primary.main' : 'rgba(255,255,255,0.03)',
                                    bgcolor: isSelected ? 'rgba(99,102,241,0.15)' : 'rgba(30,41,59,0.3)',
                                    color: isSelected ? 'primary.main' : 'text.secondary',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    whiteSpace: 'nowrap',
                                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                                    minWidth: 62,
                                    '&:hover': {
                                        bgcolor: isSelected ? 'rgba(99,102,241,0.2)' : 'rgba(30,41,59,0.5)',
                                        transform: 'translateY(-1px)',
                                    },
                                }}
                            >
                                <Typography variant='caption' sx={{ fontSize: '0.65rem', textTransform: 'uppercase', opacity: 0.7, fontWeight: 700, lineHeight: 1.2 }}>
                                    {format(parsed, 'EEE')}
                                </Typography>
                                <Typography variant='body2' sx={{ fontWeight: 800, fontSize: '0.82rem', lineHeight: 1.3 }}>
                                    {format(parsed, 'MMM d')}
                                </Typography>
                            </Box>
                        );
                    })}
                </Stack>

                <Divider orientation='vertical' flexItem sx={{ height: 28, mx: 0.5, my: 'auto', display: { xs: 'none', sm: 'block' } }} />

                {/* Filter icon */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: hasActiveFilters ? 'primary.main' : 'text.secondary', flexShrink: 0 }}>
                    <FilterListIcon sx={{ fontSize: 18 }} />
                </Box>

                {/* Zone — top-level filter; cascades down to City → State */}
                <FormControl size='small' sx={{ minWidth: 130 }}>
                    <InputLabel>Zone</InputLabel>
                    <Select
                        label='Zone'
                        value={filterZone}
                        onChange={e => handleZoneChange(e.target.value)}
                        sx={{ borderRadius: '10px', height: 40 }}
                    >
                        <MenuItem value=''>All Zones</MenuItem>
                        {availableZones.map(z => <MenuItem key={z} value={z}>{z}</MenuItem>)}
                    </Select>
                </FormControl>

                {/* City — cascades from Zone; upward-fills Zone */}
                <FormControl size='small' sx={{ minWidth: 140 }}>
                    <InputLabel>City</InputLabel>
                    <Select
                        label='City'
                        value={filterCity}
                        onChange={e => handleCityChange(e.target.value)}
                        sx={{ borderRadius: '10px', height: 40 }}
                        disabled={availableCities.length === 0}
                    >
                        <MenuItem value=''>All Cities</MenuItem>
                        {availableCities.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                    </Select>
                </FormControl>

                {/* State — cascades from Zone + City; bottom level */}
                <FormControl size='small' sx={{ minWidth: 140 }}>
                    <InputLabel>State</InputLabel>
                    <Select
                        label='State'
                        value={filterState}
                        onChange={e => handleStateChange(e.target.value)}
                        sx={{ borderRadius: '10px', height: 40 }}
                        disabled={availableStates.length === 0}
                    >
                        <MenuItem value=''>All States</MenuItem>
                        {availableStates.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                    </Select>
                </FormControl>

                {hasActiveFilters && (
                    <Button
                        size='small'
                        variant='outlined'
                        color='error'
                        onClick={handleClearFilters}
                        sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600, height: 36, flexShrink: 0 }}
                    >
                        Clear
                    </Button>
                )}

                <Box sx={{ ml: 'auto' }}>
                    <Typography variant='caption' color='text.secondary'>
                        {rows.length} order{rows.length !== 1 ? 's' : ''}
                        {hasActiveFilters ? ' (filtered)' : ''}
                    </Typography>
                </Box>
            </Box>

            {/* ── Bulk Action Bar (visible when rows selected OR filters active) ── */}
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                mb: 2,
                px: 2,
                py: 1.5,
                borderRadius: '12px',
                bgcolor: rowSelectionModel.ids.size > 0 ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                border: '1px solid',
                borderColor: rowSelectionModel.ids.size > 0 ? 'primary.main' : 'transparent',
                transition: 'all 0.2s',
                flexWrap: 'wrap',
            }}>
                {/* Select-all-in-scope button (always visible when rows exist) */}
                {rows.length > 0 && (
                    <Button
                        size='small'
                        variant={rowSelectionModel.ids.size === rows.length ? 'contained' : 'outlined'}
                        onClick={() => {
                            if (rowSelectionModel.ids.size === rows.length) {
                                setRowSelectionModel({ type: 'include', ids: new Set() });
                            } else {
                                setRowSelectionModel({ type: 'include', ids: new Set(rows.map(r => r.orderID || '')) });
                            }
                        }}
                        sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600, fontSize: '0.75rem' }}
                    >
                        {rowSelectionModel.ids.size === rows.length
                            ? `Deselect All (${rows.length})`
                            : hasActiveFilters
                                ? `Select All in Scope (${rows.length})`
                                : `Select All (${rows.length})`}
                    </Button>
                )}

                {rowSelectionModel.ids.size > 0 && (
                    <>
                        <Typography variant='body2' fontWeight={700} color='primary.main'>
                            {rowSelectionModel.ids.size} order{rowSelectionModel.ids.size !== 1 ? 's' : ''} selected
                        </Typography>
                        <Button
                            variant='contained'
                            size='small'
                            startIcon={<AssignmentIcon />}
                            onClick={() => { setBulkPoultryCodes([]); setBulkAssignOpen(true); }}
                            sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 700 }}
                        >
                            Assign Poultry Order
                        </Button>
                        <Button
                            size='small'
                            variant='text'
                            onClick={() => setRowSelectionModel({ type: 'include', ids: new Set() })}
                            sx={{ ml: 'auto', textTransform: 'none', color: 'text.secondary' }}
                        >
                            Clear selection
                        </Button>
                    </>
                )}
            </Box>

            {activeDate && (
                <Typography variant='subtitle1' fontWeight='bold' sx={{ color: 'text.primary', mb: 1 }}>
                    {format(parseISO(activeDate), 'MMMM d')} Orders
                </Typography>
            )}

            {/* ── List / Grid ────────────────────────────────────────────────────── */}
            {isMobile ? (
                <Stack spacing={1.2}>
                    {rows.map((order) => {
                        const status = order.delivery?.status || order.status || 'Ordered';
                        const orderDate = order.orderDate
                            ? new Date(order.orderDate).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                            : '-';
                        const isSelected = rowSelectionModel.ids.has(order.orderID || '');

                        return (
                            <Card
                                key={order.orderID || order.orderCode}
                                variant='outlined'
                                sx={{ borderColor: isSelected ? 'primary.main' : 'divider', cursor: 'pointer' }}
                                onClick={() => {
                                    setRowSelectionModel(prev => {
                                        const next = new Set(prev.ids);
                                        if (isSelected) next.delete(order.orderID || '');
                                        else next.add(order.orderID || '');
                                        return { type: 'include', ids: next };
                                    });
                                }}
                            >
                                <CardContent sx={{ pb: '12px !important' }}>
                                    <Stack spacing={1}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Box
                                                    sx={{
                                                        width: 18, height: 18, borderRadius: '4px', border: '2px solid',
                                                        borderColor: isSelected ? 'primary.main' : 'text.secondary',
                                                        bgcolor: isSelected ? 'primary.main' : 'transparent',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        flexShrink: 0,
                                                    }}
                                                >
                                                    {isSelected && <Box component='span' sx={{ color: 'white', fontSize: 12, lineHeight: 1 }}>✓</Box>}
                                                </Box>
                                                <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                                                    {order.orderCode || 'Shop Order'}
                                                </Typography>
                                            </Box>
                                            <Chip
                                                label={statusLabel(status)}
                                                color={(statusColors[status] || 'default') as 'success' | 'error' | 'warning' | 'info' | 'default'}
                                                size='small'
                                            />
                                        </Box>
                                        <Typography variant='caption' color='text.secondary'>
                                            {order.shopName || '-'} ({order.shopCode || '-'})
                                        </Typography>
                                        <Divider />
                                        <Typography variant='body2'>Vehicle: {resolveVehicleLabel(order)}</Typography>
                                        <Typography variant='body2'>Amount: {order.amount !== null && order.amount !== undefined ? `₹${Number(order.amount).toLocaleString('en-IN')}` : 'N/A'}</Typography>
                                        <Typography variant='body2'>Order Date: {orderDate}</Typography>

                                        {/* Inline Poultry Order Select (mobile) */}
                                        <Box onClick={e => e.stopPropagation()}>
                                            <Tooltip title={(order.status as string) === 'Approve' ? 'Approve the order before assigning a Poultry Order' : ''} disableHoverListener={(order.status as string) !== 'Approve'}>
                                            <FormControl size='small' fullWidth disabled={(order.status as string) === 'Approve'}>
                                                <InputLabel>Poultry Orders</InputLabel>
                                                <Select
                                                    multiple
                                                    label='Poultry Orders'
                                                    value={linkedCodes(order)}
                                                    onChange={e => handleInlinePoultryAssign(
                                                        order.orderID || '',
                                                        (typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value).filter(Boolean),
                                                    )}
                                                    sx={{ borderRadius: '8px' }}
                                                    renderValue={val => {
                                                        const codes = val as string[];
                                                        if (codes.length === 0) {
                                                            return <Typography variant='body2' color='text.disabled'>— None —</Typography>;
                                                        }
                                                        return (
                                                            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                                                                {codes.map(c => (
                                                                    <Chip key={c} size='small' label={c} sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }} />
                                                                ))}
                                                            </Box>
                                                        );
                                                    }}
                                                >
                                                    {getPoultryOrdersForDate(order.orderDate as string).map(po => (
                                                        <MenuItem key={po.id} value={po.poultryOrderCode || ''}>
                                                            <Checkbox
                                                                size='small'
                                                                checked={linkedCodes(order).includes(po.poultryOrderCode || '')}
                                                                sx={{ p: 0.5, mr: 1 }}
                                                            />
                                                            <Box>
                                                                <Typography variant='body2' fontWeight={700}>{po.poultryOrderCode}</Typography>
                                                                {po.henTypeName && (
                                                                    <Typography variant='caption' color='text.secondary'>{po.henTypeName}</Typography>
                                                                )}
                                                            </Box>
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                            </Tooltip>
                                        </Box>

                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                                            {(order.status as string) === 'Approve' && (
                                                <Tooltip title='Approve Order'>
                                                    <IconButton size='small' onClick={e => { e.stopPropagation(); handleApproveClick(order); }} color='secondary'>
                                                        <ApproveIcon />
                                                    </IconButton>
                                                </Tooltip>
                                            )}
                                            <Tooltip title='Edit'>
                                                <IconButton size='small' onClick={e => { e.stopPropagation(); handleEditClick(order); }} color='primary'>
                                                    <EditIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title='Delete'>
                                                <IconButton size='small' onClick={e => { e.stopPropagation(); handleDeleteClick(order); }} color='error'>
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
                    checkboxSelection
                    rowSelectionModel={rowSelectionModel}
                    onRowSelectionModelChange={setRowSelectionModel}
                    initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                    pageSizeOptions={[5, 10, 25]}
                    disableRowSelectionOnClick
                    autoHeight
                />
            )}

            {/* ── Bulk Assign Dialog ─────────────────────────────────────────────── */}
            <Dialog open={bulkAssignOpen} onClose={() => setBulkAssignOpen(false)} maxWidth='xs' fullWidth>
                <DialogTitle sx={{ fontWeight: 700 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AssignmentIcon color='primary' />
                        Assign Poultry Order
                    </Box>
                </DialogTitle>
                <DialogContent>
                    <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
                        Assigning to <strong>{rowSelectionModel.ids.size}</strong> selected shop order{rowSelectionModel.ids.size !== 1 ? 's' : ''}.
                        Vehicle &amp; driver will be auto-assigned from the first poultry order.
                    </Typography>
                    <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 1.5 }}>
                        Each poultry order carries one hen type — pick one per hen type the orders contain.
                    </Typography>
                    {bulkPoultryCodes.length > 0 && (() => {
                        const selectedIds = new Set([...rowSelectionModel.ids] as string[]);
                        const approveCount = (ordersData?.data || []).filter(o => selectedIds.has(o.orderID || '') && (o.status as string) === 'Approve').length;
                        return approveCount > 0 ? (
                            <Alert severity='warning' sx={{ mb: 1 }}>
                                <strong>{approveCount}</strong> selected order{approveCount !== 1 ? 's are' : ' is'} still pending approval and will be skipped.
                            </Alert>
                        ) : null;
                    })()}
                    {hasActiveFilters && (
                        <Box sx={{ mb: 2, px: 1.5, py: 0.75, borderRadius: '8px', bgcolor: 'rgba(99,102,241,0.08)', border: '1px solid', borderColor: 'primary.light' }}>
                            <Typography variant='caption' color='primary.main' fontWeight={700}>
                                Scope: {[filterZone, filterCity, filterState].filter(Boolean).join(' › ')}
                            </Typography>
                        </Box>
                    )}
                    <FormControl fullWidth size='small'>
                        <InputLabel>Poultry Orders</InputLabel>
                        <Select
                            multiple
                            label='Poultry Orders'
                            value={bulkPoultryCodes}
                            onChange={e => setBulkPoultryCodes(
                                (typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value).filter(Boolean),
                            )}
                            sx={{ borderRadius: '10px' }}
                            renderValue={val => {
                                const codes = val as string[];
                                if (codes.length === 0) {
                                    return <Typography variant='body2' color='text.disabled'>— None (clear assignment) —</Typography>;
                                }
                                return (
                                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                                        {codes.map((c, i) => (
                                            <Chip
                                                key={c}
                                                size='small'
                                                label={i === 0 ? `${c} (primary)` : c}
                                                color={i === 0 ? 'primary' : 'default'}
                                                sx={{ height: 22, fontSize: '0.72rem', fontWeight: 700 }}
                                            />
                                        ))}
                                    </Box>
                                );
                            }}
                        >
                            {getPoultryOrdersForDate(activeDate).map(po => (
                                <MenuItem key={po.id} value={po.poultryOrderCode || ''}>
                                    <Checkbox
                                        size='small'
                                        checked={bulkPoultryCodes.includes(po.poultryOrderCode || '')}
                                        sx={{ p: 0.5, mr: 1 }}
                                    />
                                    <Box>
                                        <Typography variant='body2' fontWeight={700}>{po.poultryOrderCode}</Typography>
                                        <Typography variant='caption' color='text.secondary'>
                                            {[po.henTypeName, po.poultryFarmName, po.registrationNumber].filter(Boolean).join(' · ')}
                                        </Typography>
                                    </Box>
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    {bulkPoultryCodes.length === 0 && (
                        <Typography variant='caption' color='warning.main' sx={{ display: 'block', mt: 1 }}>
                            Nothing selected — assigning will clear the poultry order on these shop orders.
                        </Typography>
                    )}
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={() => setBulkAssignOpen(false)} sx={{ textTransform: 'none' }}>
                        Cancel
                    </Button>
                    <Button
                        variant='contained'
                        onClick={handleBulkAssign}
                        disabled={isBulkAssigning}
                        startIcon={isBulkAssigning ? <CircularProgress size={16} /> : <AssignmentIcon />}
                        sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '8px' }}
                    >
                        {isBulkAssigning ? 'Assigning…' : 'Assign'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* ── Form Dialog ────────────────────────────────────────────────────── */}
            <ShopOrdersForm
                open={formOpen}
                onClose={() => { setFormOpen(false); setSelectedOrder(null); setIsEditing(false); }}
                onSubmit={handleFormSubmit}
                initialData={isEditing ? selectedOrder || undefined : undefined}
            />

            {/* ── Delete Dialog ──────────────────────────────────────────────────── */}
            <DeleteShopOrders
                open={deleteOpen}
                onClose={() => { setDeleteOpen(false); setSelectedOrder(null); }}
                onConfirm={handleConfirmDelete}
                orderID={selectedOrder?.orderID || ''}
            />
        </Box>
    );
}

import { useState, useMemo, type FC } from 'react';
import {
    Box,
    Typography,
    LinearProgress,
    InputAdornment,
    TextField,
    Collapse,
    Chip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import StorefrontIcon from '@mui/icons-material/Storefront';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PersonIcon from '@mui/icons-material/Person';
import EditIcon from '@mui/icons-material/Edit';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { Divider, Stack, useTheme } from '@mui/material';
import {
    useGetApiDeliveriesSummary,
    usePutApiDeliveriesId,
    usePostApiDeliveries,
    getGetApiDeliveriesSummaryQueryKey,
} from '../../api/generated/deliveries/deliveries';
import {
    usePutApiCollectionsId,
    usePostApiCollections,
    getGetApiCollectionsQueryKey,
} from '../../api/generated/collections/collections';
import { useGetApiOrders } from '../../api/generated/orders/orders';
import { format, parseISO } from 'date-fns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { IconButton, Tooltip } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import DeliveryForm from './DeliveryForm';
import DeliveryExpenseForm from '../deliveryExpenses/DeliveryExpenseForm';
import {
    usePostApiDeliveryExpenses,
    usePutApiDeliveryExpensesId,
    getGetApiDeliveryExpensesQueryKey,
} from '../../api/generated/delivery-expenses/delivery-expenses';
import type { CollectionInput, Delivery, ShopOrderWithRelations, DeliveryInput } from '../../api/generated/models';
import CollectionForm from '../collections/CollectionForm';

export const DeliveryList: FC = () => {
    const theme = useTheme();
    const { data: summaryResponse, isLoading, refetch } = useGetApiDeliveriesSummary();
    const { data: ordersData } = useGetApiOrders();
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedVehicles, setExpandedVehicles] = useState<Record<string, boolean>>({});

    // Edit/Create Modal State
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);
    const [associatedOrders, setAssociatedOrders] = useState<ShopOrderWithRelations[]>([]);
    const [selectedOrderId, setSelectedOrderId] = useState<string>('');

    const queryClient = useQueryClient();

    const { mutate: updateDelivery, isPending: isUpdating } = usePutApiDeliveriesId({
        mutation: {
            onSuccess: () => {
                setEditModalOpen(false);
                refetch();
            },
        },
    });

    const { mutate: createDelivery, isPending: isCreating } = usePostApiDeliveries({
        mutation: {
            onSuccess: () => {
                setEditModalOpen(false);
                refetch();
            },
        },
    });

    // Expense State
    const [expenseFormOpen, setExpenseFormOpen] = useState(false);
    const [selectedVehicleForExpense, setSelectedVehicleForExpense] = useState<any>(null);

    const createExpenseMutation = usePostApiDeliveryExpenses({
        mutation: {
            onSuccess: () => { setExpenseFormOpen(false); refetch(); queryClient.invalidateQueries({ queryKey: getGetApiDeliveryExpensesQueryKey() }); },
        },
    });
    const updateExpenseMutation = usePutApiDeliveryExpensesId({
        mutation: {
            onSuccess: () => { setExpenseFormOpen(false); refetch(); queryClient.invalidateQueries({ queryKey: getGetApiDeliveryExpensesQueryKey() }); },
        },
    });

    // Collection (Amount Collected) State
    const [collectFormOpen, setCollectFormOpen] = useState(false);
    const [selectedOrderForCollection, setSelectedOrderForCollection] = useState<any>(null);
    const [selectedCollectionRecord, setSelectedCollectionRecord] = useState<any>(null);

    const { mutate: updateCollection, isPending: isUpdatingCollection } = usePutApiCollectionsId({
        mutation: {
            onSuccess: () => {
                setCollectFormOpen(false);
                setSelectedOrderForCollection(null);
                setSelectedCollectionRecord(null);
                queryClient.invalidateQueries({ queryKey: getGetApiCollectionsQueryKey() });
                queryClient.invalidateQueries({ queryKey: getGetApiDeliveriesSummaryQueryKey() });
            },
        },
    });

    const createCollectionMutation = usePostApiCollections({
        mutation: {
            onSuccess: () => {
                setCollectFormOpen(false);
                setSelectedOrderForCollection(null);
                setSelectedCollectionRecord(null);
                queryClient.invalidateQueries({ queryKey: getGetApiCollectionsQueryKey() });
                queryClient.invalidateQueries({ queryKey: getGetApiDeliveriesSummaryQueryKey() });
            },
        },
    });

    const handleCollectClick = (order: any, vehicleContext: any) => {
        // Build a CollectionOrderView-compatible object from delivery summary data
        setSelectedOrderForCollection({
            shopId: order.shopId || null,
            shopCode: order.orderCode,
            shopName: order.shopName,
            totalAmount: order.amount || 0,
            totalCollected: order.totalCollected || 0,
            pendingAmount: (parseFloat(order.amount) || 0) - (parseFloat(order.totalCollected) || 0),
            collectionStatus: (order.totalCollected || 0) >= (order.amount || 0) ? 'Paid' : (order.totalCollected > 0 ? 'Partial' : 'Unpaid'),
            collectionsCount: order.collectionRecord ? 1 : 0,
            collections: order.collectionRecord ? [order.collectionRecord] : [],
            orders: [{
                orderID: order.orderId,
                orderCode: order.orderCode,
                shopName: order.shopName,
                amount: order.amount,
                status: order.status,
                driverId: vehicleContext.driverId,
                driverName: vehicleContext.driverName,
                vehicleId: vehicleContext.vehicleId,
            }],
        });
        setSelectedCollectionRecord(order.collectionRecord || null);
        setCollectFormOpen(true);
    };

    const handleEditClick = (order: any) => {
        // Always open — for both new (create) and existing (update) deliveries
        setSelectedDelivery(order.deliveryDetails || null);
        setSelectedOrderId(order.orderId || '');
        // Pass ALL orders so the form can display the pre-selected order
        setAssociatedOrders(ordersData?.data || []);
        setEditModalOpen(true);
    };

    const rawData = summaryResponse?.data || [];

    // Fallback to latest available date
    const activeDate = useMemo(() => {
        if (selectedDate && rawData.some(g => g.date === selectedDate)) {
            return selectedDate;
        }
        return rawData.length > 0 ? rawData[0].date : null;
    }, [selectedDate, rawData]);

    const activeGroup = useMemo(() => rawData.find(g => g.date === activeDate), [rawData, activeDate]);

    const filteredVehicles = useMemo(() => {
        if (!activeGroup) {return [];}
        if (!searchQuery) {return activeGroup.vehicles;}
        const lowerSearch = searchQuery.toLowerCase();
        return activeGroup.vehicles?.filter(v =>
            v.registrationNumber?.toLowerCase().includes(lowerSearch) ||
            v.vehicleType?.toLowerCase().includes(lowerSearch) ||
            v.orders?.some(o =>
                o.shopName?.toLowerCase().includes(lowerSearch) ||
                o.orderCode?.toLowerCase().includes(lowerSearch),
            ),
        ) || [];
    }, [activeGroup, searchQuery]);

    const toggleVehicle = (tripId: string) => {
        setExpandedVehicles(prev => ({ ...prev, [tripId]: !prev[tripId] }));
    };

    if (isLoading) {
        return <Typography sx={{ p: 4, color: 'text.secondary' }}>Loading delivery routes...</Typography>;
    }

    if (!rawData.length) {
        return <Typography sx={{ p: 4, color: 'text.secondary' }}>No delivery routes assigned.</Typography>;
    }

    return (
        <Box sx={{ maxWidth: '100%', mx: 'auto', p: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 2, sm: 3 }, mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography
                        variant='h4'
                        sx={{
                            fontWeight: 900,
                            color: 'text.primary',
                            letterSpacing: '-0.02em',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            fontSize: { xs: '1.25rem', sm: '2.125rem' },
                        }}
                    >
                        <Box component='span' sx={{ fontSize: '1.2em' }}>🚚</Box> Delivery Management
                    </Typography>
                </Box>
                <TextField
                    size='small'
                    placeholder='Search routes...'
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    sx={{
                        width: { xs: '100%', sm: 280 },
                        '& .MuiInputBase-root': {
                            height: 44,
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
                                const dateKey = format(date, 'yyyy-MM-dd');
                                setSelectedDate(dateKey);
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
                    {rawData.slice(0, 5).map(group => {
                        const isSelected = group.date === activeDate;
                        const parsedDate = group.date ? parseISO(group.date) : new Date();
                        return (
                            <Box
                                key={group.date}
                                onClick={() => setSelectedDate(group.date || null)}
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
                                    {format(parsedDate, 'EEE')}
                                </Typography>
                                <Typography variant='body2' sx={{ fontWeight: 800, fontSize: '0.95rem' }}>
                                    {format(parsedDate, 'MMM d')}
                                </Typography>
                            </Box>
                        );
                    })}
                </Stack>
            </Box>

            {/* Active Date Header */}
            {activeDate && (
                <Typography variant='subtitle1' fontWeight='bold' sx={{ color: 'text.primary', mb: 1 }}>
                    {format(parseISO(activeDate), 'MMMM d')} Deliveries
                </Typography>
            )}

            {/* Vehicles List */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {filteredVehicles?.map((vehicle, vIdx) => {
                    const tripId = `${vehicle.vehicleId || 0}-${(vehicle as any).poultryOrderCode || 'direct'}`;
                    const isExpanded = expandedVehicles[tripId];
                    const pct = vehicle.progress || 0;
                    const isComplete = pct === 100;

                    return (
                        <Box
                            key={`${tripId}-${vIdx}`}
                            sx={{
                                border: '1px solid',
                                borderColor: isComplete ? 'success.dark' : 'divider',
                                borderRadius: 2.5,
                                bgcolor: 'background.paper',
                                overflow: 'hidden',
                                transition: 'all 0.2s',
                            }}
                        >
                            {/* Summary Header */}
                            <Box
                                onClick={() => toggleVehicle(tripId)}
                                sx={{
                                    p: { xs: 1.5, sm: 2.5 },
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    cursor: 'pointer',
                                    flexDirection: { xs: 'column', sm: 'row' },
                                    gap: { xs: 2, sm: 0 },
                                    '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' },
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: { xs: '100%', sm: '40%' }, flex: { xs: 1, sm: 'auto' } }}>
                                    <Box
                                        sx={{
                                            width: 48,
                                            height: 48,
                                            borderRadius: '50%',
                                            bgcolor: isComplete ? 'success.dark' : 'primary.dark',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: isComplete ? 'success.light' : 'primary.light',
                                        }}
                                    >
                                        <LocalShippingIcon />
                                    </Box>
                                    <Box>
                                        <Typography variant='h6' fontWeight={700} sx={{ color: 'text.primary', lineHeight: 1.2 }}>
                                            {vehicle.registrationNumber}
                                        </Typography>
                                        <Typography variant='body2' sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            {vehicle.vehicleType}
                                            {(vehicle as any).driverName && (
                                                <>
                                                    <Box component='span' sx={{ mx: 0.5, opacity: 0.5 }}>•</Box>
                                                    <PersonIcon sx={{ fontSize: 14 }} /> {(vehicle as any).driverName}
                                                </>
                                            )}
                                        </Typography>
                                    </Box>
                                </Box>

                                {/* Progress Section */}
                                <Box sx={{ flex: 1, width: { xs: '100%', sm: 'auto' }, px: { xs: 1.5, sm: 4 } }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                        <Typography variant='caption' sx={{ color: 'text.secondary' }}>Delivery Progress</Typography>
                                        <Typography variant='caption' fontWeight={700} sx={{ color: 'text.primary' }}>{pct}%</Typography>
                                    </Box>
                                    <LinearProgress
                                        variant='determinate'
                                        value={pct}
                                        color={isComplete ? 'success' : 'primary'}
                                        sx={{
                                            height: 6,
                                            borderRadius: 3,
                                            bgcolor: 'rgba(255,255,255,0.08)',
                                            '& .MuiLinearProgress-bar': { borderRadius: 3 },
                                        }}
                                    />
                                </Box>

                                {/* Stats & Expand */}
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.5 }, ml: { xs: 0, sm: 2 }, flexDirection: { xs: 'column', sm: 'row' }, width: { xs: '100%', sm: 'auto' } }}>
                                    <Box sx={{ textAlign: 'right' }}>
                                        <Typography variant='caption' sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5, color: 'text.secondary' }}>
                                            <StorefrontIcon sx={{ fontSize: 14 }} /> {vehicle.totalAssigned} shops
                                        </Typography>
                                        <Typography variant='body2' sx={{ color: isComplete ? 'success.main' : 'warning.main', fontWeight: 600 }}>
                                            {vehicle.totalDelivered} delivered ({(vehicle as any).totalBirds} / {(vehicle as any).plannedBirds || 0} birds • {(vehicle as any).totalWeight?.toFixed(1) || '0.0'} / {((vehicle as any).plannedWeight || 0).toFixed(1)} kg)
                                        </Typography>
                                    </Box>

                                    {/* Expense Button */}
                                    {(vehicle as any).poultryOrderId && (
                                        <Tooltip title={(vehicle as any).expense ? 'Edit Expense' : 'Add Expense'}>
                                            <Box
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setSelectedVehicleForExpense(vehicle);
                                                    setExpenseFormOpen(true);
                                                }}
                                                sx={{
                                                    px: 1.5, py: 0.6,
                                                    borderRadius: 1.5,
                                                    border: '1px solid',
                                                    borderColor: (vehicle as any).expense ? 'success.dark' : 'rgba(255,255,255,0.15)',
                                                    bgcolor: (vehicle as any).expense ? 'rgba(76,175,80,0.1)' : 'rgba(255,255,255,0.04)',
                                                    cursor: 'pointer',
                                                    display: 'flex', alignItems: 'center', gap: 0.5,
                                                    '&:hover': { bgcolor: (vehicle as any).expense ? 'rgba(76,175,80,0.18)' : 'rgba(255,255,255,0.08)' },
                                                    transition: 'all 0.2s',
                                                }}
                                            >
                                                <Typography variant='caption' fontWeight={700} sx={{ color: (vehicle as any).expense ? 'success.light' : 'text.secondary', fontSize: '0.7rem' }}>
                                                    {(vehicle as any).expense ? '✅ Expense' : '+ Expense'}
                                                </Typography>
                                            </Box>
                                        </Tooltip>
                                    )}

                                    <Box sx={{
                                        width: 28, height: 28,
                                        borderRadius: 1.5,
                                        bgcolor: 'rgba(255,255,255,0.05)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                    }}>
                                        {isExpanded ? <KeyboardArrowUpIcon fontSize='small' /> : <KeyboardArrowDownIcon fontSize='small' />}
                                    </Box>
                                </Box>
                            </Box>

                            <Collapse in={isExpanded}>
                                <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.08)', p: 0 }}>

                                    {/* ── Driver Financial Settlement Banner ── */}
                                    {((vehicle as any).totalCollectedFromShops > 0 || (vehicle as any).totalExpenses > 0) && (
                                        <Box sx={{
                                            mx: 2.5, mt: 2, mb: 1,
                                            borderRadius: 2,
                                            border: '1px solid rgba(255,193,7,0.2)',
                                            bgcolor: 'rgba(255,193,7,0.04)',
                                            overflow: 'hidden',
                                        }}>
                                            {/* Banner Title */}
                                            <Box sx={{ px: 2, py: 1, borderBottom: '1px solid rgba(255,193,7,0.12)', display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Typography variant='caption' fontWeight={800} sx={{ color: 'warning.main', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                                    💼 Driver Settlement Summary
                                                </Typography>
                                            </Box>
                                            {/* 3 Tiles */}
                                            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 0 }}>
                                                {/* Collected */}
                                                <Box sx={{ p: 1.5, borderRight: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
                                                    <Typography variant='caption' sx={{ color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.6rem', fontWeight: 700, display: 'block' }}>
                                                        💰 Collected from Shops
                                                    </Typography>
                                                    <Typography variant='body1' fontWeight={800} sx={{ color: '#4ade80', mt: 0.25 }}>
                                                        ₹{Number((vehicle as any).totalCollectedFromShops || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                                    </Typography>
                                                </Box>
                                                {/* Expenses */}
                                                <Box sx={{ p: 1.5, borderRight: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
                                                    <Typography variant='caption' sx={{ color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.6rem', fontWeight: 700, display: 'block' }}>
                                                        🧾 Trip Expenses
                                                    </Typography>
                                                    <Typography variant='body1' fontWeight={800} sx={{ color: '#f87171', mt: 0.25 }}>
                                                        − ₹{Number((vehicle as any).totalExpenses || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                                    </Typography>
                                                </Box>
                                                {/* Net Handover */}
                                                <Box sx={{ p: 1.5, textAlign: 'center', bgcolor: 'rgba(255,193,7,0.08)' }}>
                                                    <Typography variant='caption' sx={{ color: 'warning.main', textTransform: 'uppercase', fontSize: '0.6rem', fontWeight: 700, display: 'block' }}>
                                                        📤 Net to Hand Over
                                                    </Typography>
                                                    <Typography variant='body1' fontWeight={900} sx={{ color: 'warning.light', mt: 0.25 }}>
                                                        ₹{Number((vehicle as any).netHandover || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </Box>
                                    )}

                                    {vehicle.orders?.map((order, idx) => {
                                        const isOrdDelivered = order.status === 'Delivered';
                                        const delivery = order.deliveryDetails;
                                        const ordered = (order as any).orderDetails || [];
                                        const collected = (delivery?.henDeliveries as any) || [];

                                        // Merge to show comparative list
                                        const henTypes = Array.from(new Set([
                                            ...ordered.map((o: any) => o.henType),
                                            ...collected.map((c: any) => c.henType),
                                        ]));

                                        return (
                                            <Box
                                                key={order.orderId}
                                                sx={{
                                                    p: 2.5,
                                                    px: 3,
                                                    borderBottom: idx === (vehicle.orders?.length || 0) - 1 ? 'none' : '1px solid rgba(255,255,255,0.05)',
                                                    '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' },
                                                }}
                                            >
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                                    <Box sx={{ flex: 1 }}>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                                            <Typography variant='subtitle2' fontWeight={700} color='text.primary'>
                                                                {order.shopName}
                                                            </Typography>
                                                            {isOrdDelivered && <CheckCircleIcon sx={{ fontSize: 16, color: 'success.main' }} />}
                                                        </Box>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                                                            <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                                                                {order.orderCode} • ₹{Number(order.amount).toLocaleString()}
                                                            </Typography>
                                                            {(order as any).totalCollected > 0 && (
                                                                <Chip
                                                                    label={`Cash Collected: ₹${Number((order as any).totalCollected).toLocaleString()}`}
                                                                    size='small'
                                                                    sx={{ height: 18, fontSize: '0.65rem', bgcolor: 'rgba(76,175,80,0.1)', color: 'success.light', border: '1px solid rgba(76,175,80,0.2)', fontWeight: 600 }}
                                                                />
                                                            )}
                                                        </Box>
                                                    </Box>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Tooltip title={collected.length > 0 ? 'Edit Delivery' : 'Add Delivery'}>
                                                            <IconButton
                                                                size='small'
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleEditClick(order);
                                                                }}
                                                                sx={{
                                                                    color: collected.length > 0 ? 'rgba(255,255,255,0.4)' : 'success.main',
                                                                    '&:hover': { color: 'primary.main' },
                                                                }}
                                                            >
                                                                {collected.length > 0
                                                                    ? <EditIcon fontSize='small' />
                                                                    : <AddCircleOutlineIcon fontSize='small' />}
                                                            </IconButton>
                                                        </Tooltip>
                                                        {/* Record Collection Button — only for delivered orders */}
                                                        {isOrdDelivered && (
                                                            <Tooltip title={(order as any).collectionRecord ? 'Edit Payment Collected' : 'Record Payment Collected'}>
                                                                <Box
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleCollectClick(order, vehicle);
                                                                    }}
                                                                    sx={{
                                                                        px: 1.2, py: 0.4,
                                                                        borderRadius: 1.5,
                                                                        border: (order as any).collectionRecord
                                                                            ? '1px solid rgba(255,193,7,0.4)'
                                                                            : '1px solid rgba(76,175,80,0.4)',
                                                                        bgcolor: (order as any).collectionRecord
                                                                            ? 'rgba(255,193,7,0.08)'
                                                                            : 'rgba(76,175,80,0.08)',
                                                                        cursor: 'pointer',
                                                                        display: 'flex', alignItems: 'center', gap: 0.5,
                                                                        '&:hover': {
                                                                            bgcolor: (order as any).collectionRecord
                                                                                ? 'rgba(255,193,7,0.18)'
                                                                                : 'rgba(76,175,80,0.18)',
                                                                        },
                                                                        transition: 'all 0.2s',
                                                                    }}
                                                                >
                                                                    <Typography variant='caption' fontWeight={700} sx={{
                                                                        color: (order as any).collectionRecord ? 'warning.light' : 'success.light',
                                                                        fontSize: '0.7rem',
                                                                    }}>
                                                                        {(order as any).collectionRecord ? '✏️ Edit Pay' : '💰 Collect'}
                                                                    </Typography>
                                                                </Box>
                                                            </Tooltip>
                                                        )}
                                                        <Chip
                                                            label={order.status}
                                                            size='small'
                                                            color={isOrdDelivered ? 'success' : 'warning'}
                                                            sx={{ fontWeight: 700, fontSize: '0.7rem', height: 24 }}
                                                        />
                                                    </Box>
                                                </Box>

                                                {/* Comparative Table View */}
                                                {henTypes.length > 0 && (
                                                    <Box sx={{
                                                        bgcolor: 'rgba(0,0,0,0.3)',
                                                        borderRadius: 2,
                                                        overflow: { xs: 'auto', sm: 'hidden' },
                                                        border: '1px solid rgba(255,255,255,0.05)',
                                                    }}>
                                                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: '2fr 1.5fr 1.5fr 1.5fr' }, p: 1, bgcolor: 'rgba(255,255,255,0.02)' }}>
                                                            <Typography sx={{ color: 'text.secondary', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase' }}>Item</Typography>
                                                            <Typography sx={{ color: 'text.secondary', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', textAlign: 'center', display: { xs: 'none', sm: 'block' } }}>Ordered</Typography>
                                                            <Typography sx={{ color: 'text.secondary', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', textAlign: 'center' }}>Delivered</Typography>
                                                            <Typography sx={{ color: 'text.secondary', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', textAlign: 'center', display: { xs: 'none', sm: 'block' } }}>Pending</Typography>
                                                        </Box>
                                                        {henTypes.map((type: any, hIdx) => {
                                                            const ord = ordered.find((o: any) => o.henType === type);
                                                            const col = collected.find((c: any) => c.henType === type);

                                                            const ordQty = ord?.birdCount || 0;
                                                            const colQty = col?.quantity || 0;
                                                            const pendQty = Math.max(0, ordQty - colQty);

                                                            const ordWeight = ord?.weightKg || 0;
                                                            const colWeight = col?.totalWeightKg || 0;
                                                            const pendWeight = Math.max(0, ordWeight - colWeight);

                                                            return (
                                                                <Box key={`${type}-${hIdx}`} sx={{
                                                                    display: 'grid',
                                                                    gridTemplateColumns: { xs: '1fr 1fr', sm: '2fr 1.5fr 1.5fr 1.5fr' },
                                                                    p: 1.2,
                                                                    borderTop: '1px solid rgba(255,255,255,0.03)',
                                                                    '&:hover': { bgcolor: 'rgba(255,255,255,0.01)' },
                                                                }}>
                                                                    <Typography variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                                                        {type.replace(/_/g, ' ')}
                                                                    </Typography>
                                                                    <Box sx={{ textAlign: 'center', display: { xs: 'none', sm: 'block' } }}>
                                                                        <Typography variant='body2' sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>{ordQty} birds</Typography>
                                                                        {ordWeight > 0 && <Typography variant='caption' sx={{ color: 'text.disabled', fontSize: '0.65rem' }}>{ordWeight}kg</Typography>}
                                                                    </Box>
                                                                    <Box sx={{ textAlign: 'center' }}>
                                                                        <Typography variant='body2' sx={{ color: colQty > 0 ? 'success.light' : 'text.disabled', fontSize: '0.75rem', fontWeight: colQty > 0 ? 600 : 400 }}>{colQty} birds</Typography>
                                                                        {colWeight > 0 && <Typography variant='caption' sx={{ color: 'text.secondary', fontSize: '0.65rem' }}>{colWeight}kg</Typography>}
                                                                    </Box>
                                                                    <Box sx={{ textAlign: 'center', display: { xs: 'none', sm: 'block' } }}>
                                                                        <Typography variant='body2' sx={{ color: pendQty > 0 ? 'warning.light' : 'success.main', fontSize: '0.75rem', fontWeight: 600 }}>
                                                                            {pendQty} birds
                                                                        </Typography>
                                                                        {pendWeight > 0 && <Typography variant='caption' sx={{ color: 'text.secondary', fontSize: '0.65rem' }}>{pendWeight}kg</Typography>}
                                                                    </Box>
                                                                </Box>
                                                            );
                                                        })}
                                                    </Box>
                                                )}
                                            </Box>
                                        );
                                    })}
                                </Box>
                            </Collapse>
                        </Box>
                    );
                })}
            </Box>
            {/* Edit Modal */}
            <DeliveryForm
                open={editModalOpen}
                delivery={selectedDelivery}
                orders={associatedOrders}
                preselectedOrderId={selectedOrderId}
                isSubmitting={isUpdating || isCreating}
                onClose={() => { setEditModalOpen(false); setSelectedOrderId(''); }}
                onSubmit={(data) => {
                    if (selectedDelivery?.id) {
                        // Update existing delivery
                        updateDelivery({ id: selectedDelivery.id, data: data as DeliveryInput });
                    } else {
                        // Create new delivery
                        createDelivery({ data: data as DeliveryInput });
                    }
                }}
            />

            {/* Expense Form Dialog */}
            {expenseFormOpen && selectedVehicleForExpense && (
                <DeliveryExpenseForm
                    open={expenseFormOpen}
                    expense={(selectedVehicleForExpense as any).expense || null}
                    poultryOrders={
                        (selectedVehicleForExpense as any).expense
                            ? []
                            : [{
                                id: (selectedVehicleForExpense as any).poultryOrderId,
                                poultryOrderCode: (selectedVehicleForExpense as any).poultryOrderCode,
                                poultryFarmName: '',
                                driverName: (selectedVehicleForExpense as any).driverName || '',
                                status: 'Delivered',
                            }]
                    }
                    initialDate={activeDate ?? undefined}
                    isSubmitting={createExpenseMutation.isPending || updateExpenseMutation.isPending}
                    onClose={() => { setExpenseFormOpen(false); setSelectedVehicleForExpense(null); }}
                    onSubmit={(data: Record<string, unknown>) => {
                        const existing = (selectedVehicleForExpense as any).expense;
                        if (existing?.id) {
                            updateExpenseMutation.mutate({ id: existing.id, data });
                        } else {
                            createExpenseMutation.mutate({ data: { ...data, poultryOrderId: (selectedVehicleForExpense as any).poultryOrderId } });
                        }
                    }}
                />
            )}

            {/* Collection (Amount Collected) Dialog */}
            {collectFormOpen && selectedOrderForCollection && (
                <CollectionForm
                    open={collectFormOpen}
                    shop={selectedOrderForCollection}
                    record={selectedCollectionRecord}
                    isSubmitting={createCollectionMutation.isPending || isUpdatingCollection}
                    fromDelivery={true}
                    onClose={() => { setCollectFormOpen(false); setSelectedOrderForCollection(null); setSelectedCollectionRecord(null); }}
                    onSubmit={(data: CollectionInput) => {
                        if (selectedCollectionRecord?.id) {
                            updateCollection({ id: selectedCollectionRecord.id, data: data as any });
                        } else {
                            createCollectionMutation.mutate({ data });
                        }
                    }}
                />
            )}
        </Box>
    );
};

export default DeliveryList;

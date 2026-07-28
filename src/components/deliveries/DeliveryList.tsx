import { useState, useMemo, useRef, type FC } from 'react';
import {
    Box,
    Typography,
    LinearProgress,
    InputAdornment,
    TextField,
    Chip,
    Divider,
    Stack,
    useTheme,
    IconButton,
    Tooltip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useQueryClient } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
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
import {
    usePostApiDeliveryExpenses,
    usePutApiDeliveryExpensesId,
    getGetApiDeliveryExpensesQueryKey,
} from '../../api/generated/delivery-expenses/delivery-expenses';
import type { CollectionInput, Delivery, ShopOrderWithRelations, DeliveryInput } from '../../api/generated/models';
import DeliveryForm from './DeliveryForm';
import DeliveryExpenseForm from '../deliveryExpenses/DeliveryExpenseForm';
import CollectionForm from '../collections/CollectionForm';
import DeliveryDetailDrawer from './DeliveryDetailDrawer';

// ─── Helpers ────────────────────────────────────────────────────────────────

const formatCurrency = (value: number | undefined | null) =>
    `₹${Number(value ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}`;

const statusColorForProgress = (pct: number) =>
    (pct >= 100 ? '#22C55E' : pct > 50 ? '#6366F1' : '#F59E0B');

// A vehicle can run more than one route on the same day, so the trip — not the
// vehicle alone — is the unique identity for row keys and the open drawer.
const tripId = (vehicle: any): string => `${vehicle.vehicleId || 0}-${vehicle.poultryOrderCode || 'direct'}`;

// ─── Compact ledger grid layout ─────────────────────────────────────────────

const ROW_GRID = 'minmax(200px, 2fr) minmax(120px, 1.2fr) minmax(140px, 1.4fr) minmax(110px, 1.1fr) 120px 110px 40px';

// ─── Vehicles Ledger Header ─────────────────────────────────────────────

const VehiclesLedgerHeader: FC = () => (
    <Box
        sx={{
            display: { xs: 'none', md: 'grid' },
            gridTemplateColumns: ROW_GRID,
            alignItems: 'center',
            gap: 2,
            px: 2.5,
            py: 1.25,
            position: 'sticky',
            top: 0,
            zIndex: 3,
            bgcolor: 'background.paper',
            borderBottom: '1px solid rgba(148, 163, 184, 0.18)',
        }}
    >
        {['Vehicle', 'Driver', 'Progress', 'Shops / Birds', 'Status', '', ''].map((h, i) => (
            <Typography
                key={h || `hdr-${i}`}
                variant='caption'
                sx={{
                    color: 'text.secondary',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    fontSize: '0.62rem',
                    textAlign: i >= 3 && i < 5 ? 'center' : 'left',
                }}
            >
                {h}
            </Typography>
        ))}
    </Box>
);

// ─── Vehicle Row (compact ledger line — click opens the detail drawer) ─────

interface VehicleRowProps {
    vehicle: any;
    onOpenDetail: () => void;
    onExpenseClick: (vehicle: any) => void;
}

const VehicleRow: FC<VehicleRowProps> = ({ vehicle, onOpenDetail, onExpenseClick }) => {
    const pct = vehicle.progress || 0;
    const isComplete = pct === 100;
    const statusColor = statusColorForProgress(pct);

    const statusDot = (
        <Box
            component='span'
            sx={{
                width: 9,
                height: 9,
                borderRadius: '50%',
                bgcolor: statusColor,
                flexShrink: 0,
                boxShadow: `0 0 8px ${statusColor}66`,
            }}
        />
    );

    const progressBar = (
        <LinearProgress
            variant='determinate'
            value={pct}
            sx={{
                flex: 1,
                height: 6,
                borderRadius: 3,
                bgcolor: 'rgba(148, 163, 184, 0.18)',
                '& .MuiLinearProgress-bar': {
                    borderRadius: 3,
                    background: isComplete
                        ? 'linear-gradient(90deg, #22C55E 0%, #4ADE80 100%)'
                        : pct > 50
                            ? 'linear-gradient(90deg, #6366F1 0%, #A855F7 100%)'
                            : 'linear-gradient(90deg, #F59E0B 0%, #FBBF24 100%)',
                },
            }}
        />
    );

    const expenseButton = vehicle.poultryOrderId && (
        <Tooltip title={vehicle.expense ? 'Edit Expense' : 'Add Expense'}>
            <Box
                onClick={(e) => {
                    e.stopPropagation();
                    onExpenseClick(vehicle);
                }}
                sx={{
                    px: 0.75,
                    py: 0.4,
                    borderRadius: '6px',
                    border: vehicle.expense ? '1px solid rgba(76, 175, 80, 0.3)' : '1px solid rgba(148, 163, 184, 0.2)',
                    bgcolor: vehicle.expense ? 'rgba(76, 175, 80, 0.08)' : 'rgba(148, 163, 184, 0.06)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 0.3,
                    '&:hover': { bgcolor: vehicle.expense ? 'rgba(76, 175, 80, 0.16)' : 'rgba(148, 163, 184, 0.12)' },
                    transition: 'all 0.2s',
                }}
            >
                <Typography sx={{ color: vehicle.expense ? 'success.light' : 'text.secondary', fontSize: '0.65rem', fontWeight: 600 }}>
                    {vehicle.expense ? 'Edit Expense' : 'Add Expense'}
                </Typography>
            </Box>
        </Tooltip>
    );

    const openButton = (
        <Tooltip title='View delivery details'>
            <IconButton size='small' sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main', bgcolor: 'rgba(99, 102, 241, 0.08)' } }}>
                <ChevronRightIcon fontSize='small' />
            </IconButton>
        </Tooltip>
    );

    return (
        <Box
            sx={{
                borderLeft: `3px solid ${statusColor}`,
                borderBottom: '1px solid rgba(148, 163, 184, 0.12)',
                transition: 'background 0.15s',
                '&:last-of-type': { borderBottom: 'none' },
            }}
        >
            {/* ── Desktop: single dense ledger line ── */}
            <Box
                onClick={onOpenDetail}
                sx={{
                    display: { xs: 'none', md: 'grid' },
                    gridTemplateColumns: ROW_GRID,
                    alignItems: 'center',
                    gap: 2,
                    px: 2.5,
                    py: 1.25,
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'rgba(148, 163, 184, 0.06)' },
                }}
            >
                {/* Vehicle */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                    {statusDot}
                    <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: 'text.primary', lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {vehicle.registrationNumber}
                        </Typography>
                        <Typography sx={{ fontSize: '0.66rem', color: 'text.secondary', fontWeight: 500 }}>
                            {vehicle.vehicleType}
                        </Typography>
                    </Box>
                </Box>

                {/* Driver */}
                <Box>
                    <Typography sx={{ fontWeight: 600, fontSize: '0.84rem', color: 'text.primary', lineHeight: 1.25 }}>
                        {vehicle.driverName || '—'}
                    </Typography>
                </Box>

                {/* Progress */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {progressBar}
                    <Typography sx={{ fontSize: '0.72rem', fontWeight: 800, color: statusColor, minWidth: 34, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                        {pct}%
                    </Typography>
                </Box>

                {/* Shops / Birds */}
                <Box sx={{ textAlign: 'center' }}>
                    <Typography sx={{ fontWeight: 600, fontSize: '0.80rem', color: 'text.primary', lineHeight: 1.2 }}>
                        {vehicle.totalAssigned} shops
                    </Typography>
                    <Typography sx={{ fontWeight: 500, fontSize: '0.70rem', color: 'text.secondary', lineHeight: 1.2 }}>
                        {vehicle.totalDelivered}/{vehicle.totalAssigned}
                    </Typography>
                </Box>

                {/* Status */}
                <Box sx={{ textAlign: 'center' }}>
                    <Chip
                        label={isComplete ? 'Complete' : 'In Progress'}
                        size='small'
                        color={isComplete ? 'success' : 'warning'}
                        sx={{ fontWeight: 700, fontSize: '0.65rem', height: 22 }}
                    />
                </Box>

                {/* Expense quick action */}
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    {expenseButton}
                </Box>

                {/* Open detail */}
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    {openButton}
                </Box>
            </Box>

            {/* ── Mobile: compact stacked card ── */}
            <Box
                onClick={onOpenDetail}
                sx={{ display: { xs: 'block', md: 'none' }, px: 2, py: 1.5, cursor: 'pointer' }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1 }}>
                    {statusDot}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: 'text.primary', lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {vehicle.registrationNumber}
                        </Typography>
                        <Typography sx={{ fontSize: '0.66rem', color: 'text.secondary', fontWeight: 500 }}>
                            {vehicle.vehicleType} • {vehicle.driverName || 'No driver'}
                        </Typography>
                    </Box>
                    {expenseButton}
                    {openButton}
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    {progressBar}
                    <Typography sx={{ fontSize: '0.72rem', fontWeight: 800, color: statusColor, minWidth: 34, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                        {pct}%
                    </Typography>
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                    <Box>
                        <Typography sx={{ fontSize: '0.58rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
                            Shops
                        </Typography>
                        <Typography sx={{ fontWeight: 600, fontSize: '0.80rem', color: 'text.primary' }}>
                            {vehicle.totalDelivered}/{vehicle.totalAssigned}
                        </Typography>
                    </Box>
                    <Box>
                        <Typography sx={{ fontSize: '0.58rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
                            Status
                        </Typography>
                        <Chip
                            label={isComplete ? 'Complete' : 'In Progress'}
                            size='small'
                            color={isComplete ? 'success' : 'warning'}
                            sx={{ fontWeight: 700, fontSize: '0.65rem', height: 20 }}
                        />
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};

// ─── Main Component ─────────────────────────────────────────────────────

export const DeliveryList: FC = () => {
    const theme = useTheme();
    const { data: summaryResponse, isLoading, refetch } = useGetApiDeliveriesSummary();
    const { data: ordersData } = useGetApiOrders();
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [detailTripId, setDetailTripId] = useState<string | null>(null);

    // Edit/Create Modal State
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);
    const [associatedOrders, setAssociatedOrders] = useState<ShopOrderWithRelations[]>([]);
    const [selectedOrderId, setSelectedOrderId] = useState<string>('');

    // Expense State
    const [expenseFormOpen, setExpenseFormOpen] = useState(false);
    const [selectedVehicleForExpense, setSelectedVehicleForExpense] = useState<any>(null);

    // Collection State
    const [collectFormOpen, setCollectFormOpen] = useState(false);
    const [selectedOrderForCollection, setSelectedOrderForCollection] = useState<any>(null);
    const [selectedCollectionRecord, setSelectedCollectionRecord] = useState<any>(null);

    const queryClient = useQueryClient();

    const { mutate: updateDelivery, isPending: isUpdating } = usePutApiDeliveriesId({
        mutation: { onSuccess: () => { setEditModalOpen(false); refetch(); } },
    });

    const { mutate: createDelivery, isPending: isCreating } = usePostApiDeliveries({
        mutation: { onSuccess: () => { setEditModalOpen(false); refetch(); } },
    });

    const createExpenseMutation = usePostApiDeliveryExpenses({
        mutation: {
            onSuccess: () => {
                setExpenseFormOpen(false);
                refetch();
                queryClient.invalidateQueries({ queryKey: getGetApiDeliveryExpensesQueryKey() });
            },
        },
    });

    const updateExpenseMutation = usePutApiDeliveryExpensesId({
        mutation: {
            onSuccess: () => {
                setExpenseFormOpen(false);
                refetch();
                queryClient.invalidateQueries({ queryKey: getGetApiDeliveryExpensesQueryKey() });
            },
        },
    });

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
        setSelectedDelivery(order.deliveryDetails || null);
        setSelectedOrderId(order.orderId || '');
        setAssociatedOrders(ordersData?.data || []);
        setEditModalOpen(true);
    };

    const rawData = summaryResponse?.data || [];
    const activeDate = useMemo(() => {
        if (selectedDate && rawData.some(g => g.date === selectedDate)) {return selectedDate;}
        return rawData.length > 0 ? rawData[0].date : null;
    }, [selectedDate, rawData]);

    const activeGroup = useMemo(() => rawData.find(g => g.date === activeDate), [rawData, activeDate]);

    const filteredVehicles = useMemo(() => {
        if (!activeGroup) {return [];}
        if (!searchQuery) {return activeGroup.vehicles || [];}
        const lowerSearch = searchQuery.toLowerCase();
        return (activeGroup.vehicles || []).filter(v =>
            v.registrationNumber?.toLowerCase().includes(lowerSearch) ||
            v.vehicleType?.toLowerCase().includes(lowerSearch) ||
            v.orders?.some(o =>
                o.shopName?.toLowerCase().includes(lowerSearch) ||
                o.orderCode?.toLowerCase().includes(lowerSearch),
            ),
        );
    }, [activeGroup, searchQuery]);

    // Summary totals for the active day, scoped to the current search.
    const summaryTotals = useMemo(() => filteredVehicles.reduce((acc, v: any) => {
        acc.totalShops += v.totalAssigned || 0;
        acc.deliveredShops += v.totalDelivered || 0;
        acc.totalBirds += v.totalBirds || 0;
        acc.totalCollected += v.totalCollectedFromShops || 0;
        acc.totalExpenses += v.totalExpenses || 0;
        acc.totalSinkageWeight += v.sinkageWeightKg || 0;
        return acc;
    }, { totalShops: 0, deliveredShops: 0, totalBirds: 0, totalCollected: 0, totalExpenses: 0, totalSinkageWeight: 0 }), [filteredVehicles]);

    // The open drawer is keyed by tripId so its contents stay in sync with refetched data.
    const detailVehicle = useMemo(
        () => (detailTripId === null ? null : filteredVehicles.find(v => tripId(v) === detailTripId) ?? null),
        [filteredVehicles, detailTripId],
    );
    // Retain the last vehicle so the drawer keeps its contents during the slide-out animation.
    const lastDetailVehicleRef = useRef<any>(null);
    if (detailVehicle) { lastDetailVehicleRef.current = detailVehicle; }

    if (isLoading) {
        return <Typography sx={{ p: 4, color: 'text.secondary' }}>Loading deliveries...</Typography>;
    }

    if (!rawData.length) {
        return <Typography sx={{ p: 4, color: 'text.secondary' }}>No deliveries assigned.</Typography>;
    }

    return (
        <Box sx={{ width: '100%' }}>
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 2, sm: 3 }, mb: 1 }}>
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
            <Box sx={{ mb: 2.5 }}>
                <Typography variant='body1' sx={{ color: 'text.secondary', fontWeight: 500 }}>
                    Grouped by vehicle route · click a row for full delivery details
                </Typography>
            </Box>

            {/* Date Navigation */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, mb: 2.5, overflowX: 'auto', pb: 1, py: 1, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                        label='Filter by Date'
                        value={activeDate ? parseISO(activeDate) : null}
                        onChange={(date) => {
                            if (date) {setSelectedDate(format(date, 'yyyy-MM-dd'));}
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
                                    transition: 'all 0.3s',
                                    whiteSpace: 'nowrap',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    minWidth: { xs: 65, sm: 80 },
                                    '&:hover': {
                                        bgcolor: isSelected ? 'rgba(99, 102, 241, 0.2)' : 'rgba(30, 41, 59, 0.5)',
                                        transform: 'translateY(-2px)',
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

            {/* ── Summary Cards ── */}
            {activeDate && (
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr 1fr', sm: '1fr 1fr 1fr 1fr 1fr 1fr' },
                        gap: 1.5,
                        mb: 2.5,
                    }}
                >
                    {[
                        { label: 'Vehicles', value: String(filteredVehicles.length), color: 'text.primary', bg: theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.4)' : 'rgba(255, 255, 255, 0.4)' },
                        { label: 'Shops Delivered', value: `${summaryTotals.deliveredShops}/${summaryTotals.totalShops}`, color: 'primary.main', bg: theme.palette.mode === 'dark' ? 'rgba(99, 102, 241, 0.08)' : 'rgba(79, 70, 229, 0.05)' },
                        { label: 'Birds Delivered', value: summaryTotals.totalBirds.toLocaleString('en-IN'), color: 'success.main', bg: theme.palette.mode === 'dark' ? 'rgba(34, 197, 94, 0.08)' : 'rgba(34, 197, 94, 0.05)' },
                        { label: 'Sinkage', value: `${summaryTotals.totalSinkageWeight.toFixed(1)}kg`, color: summaryTotals.totalSinkageWeight > 0 ? 'error.main' : 'text.secondary', bg: theme.palette.mode === 'dark' ? 'rgba(239, 68, 68, 0.08)' : 'rgba(239, 68, 68, 0.05)' },
                        { label: 'Collected', value: formatCurrency(summaryTotals.totalCollected), color: 'success.main', bg: theme.palette.mode === 'dark' ? 'rgba(34, 197, 94, 0.08)' : 'rgba(34, 197, 94, 0.05)' },
                        { label: 'Expenses', value: formatCurrency(summaryTotals.totalExpenses), color: 'error.main', bg: theme.palette.mode === 'dark' ? 'rgba(239, 68, 68, 0.08)' : 'rgba(239, 68, 68, 0.05)' },
                    ].map(item => (
                        <Box
                            key={item.label}
                            sx={{
                                bgcolor: item.bg,
                                border: '1px solid rgba(255, 255, 255, 0.05)',
                                borderRadius: '18px',
                                px: 2.5,
                                py: 1.75,
                                backdropFilter: 'blur(10px)',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    transform: 'translateY(-2px)',
                                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                                    borderColor: 'rgba(255, 255, 255, 0.1)',
                                },
                            }}
                        >
                            <Typography variant='caption' sx={{ color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em', display: 'block', mb: 0.5 }}>
                                {item.label}
                            </Typography>
                            <Typography variant='h5' fontWeight={900} sx={{ color: item.color, lineHeight: 1.2, letterSpacing: '-0.02em' }}>
                                {item.value}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            )}

            {/* Vehicles Ledger */}
            {filteredVehicles.length === 0 ? (
                <Typography sx={{ p: 2, color: 'text.secondary', textAlign: 'center' }}>
                    No vehicles found for this date.
                </Typography>
            ) : (
                <Box
                    sx={{
                        borderRadius: '16px',
                        border: '1px solid rgba(148, 163, 184, 0.18)',
                        bgcolor: theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.35)' : 'rgba(255, 255, 255, 0.5)',
                        backdropFilter: 'blur(10px)',
                        overflow: 'auto',
                        maxHeight: { xs: 'none', md: 'calc(100vh - 300px)' },
                    }}
                >
                    <VehiclesLedgerHeader />
                    {filteredVehicles.map((vehicle, vIdx) => (
                        <VehicleRow
                            key={`${tripId(vehicle)}-${vIdx}`}
                            vehicle={vehicle}
                            onOpenDetail={() => setDetailTripId(tripId(vehicle))}
                            onExpenseClick={(v) => { setSelectedVehicleForExpense(v); setExpenseFormOpen(true); }}
                        />
                    ))}
                </Box>
            )}

            {/* ── Vehicle Detail Drawer (slides in from the right) ── */}
            <DeliveryDetailDrawer
                vehicle={detailVehicle ?? lastDetailVehicleRef.current}
                open={detailTripId !== null}
                onClose={() => setDetailTripId(null)}
                onEditOrder={handleEditClick}
                onCollectClick={handleCollectClick}
                onExpenseClick={(v) => { setSelectedVehicleForExpense(v); setExpenseFormOpen(true); }}
            />

            {/* Modals */}
            <DeliveryForm
                open={editModalOpen}
                delivery={selectedDelivery}
                orders={associatedOrders}
                preselectedOrderId={selectedOrderId}
                isSubmitting={isUpdating || isCreating}
                onClose={() => { setEditModalOpen(false); setSelectedOrderId(''); }}
                onSubmit={(data) => {
                    if (selectedDelivery?.id) {
                        updateDelivery({ id: selectedDelivery.id, data: data as DeliveryInput });
                    } else {
                        createDelivery({ data: data as DeliveryInput });
                    }
                }}
            />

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

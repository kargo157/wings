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
import EditIcon from '@mui/icons-material/Edit';
import { useGetApiDeliveriesSummary } from '../../api/generated/deliveries/deliveries';
import { usePutApiDeliveriesId } from '../../api/generated/deliveries/deliveries';
import { useGetApiOrders } from '../../api/generated/orders/orders';
import { format, parseISO } from 'date-fns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { IconButton, Tooltip } from '@mui/material';
import DeliveryForm from './DeliveryForm';
import type { Delivery, ShopOrderWithRelations, DeliveryInput } from '../../api/generated/models';

export const DeliveryList: FC = () => {
    const { data: summaryResponse, isLoading, refetch } = useGetApiDeliveriesSummary();
    const { data: ordersData } = useGetApiOrders();
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedVehicles, setExpandedVehicles] = useState<Record<number, boolean>>({});

    // Edit Modal State
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);
    const [associatedOrders, setAssociatedOrders] = useState<ShopOrderWithRelations[]>([]);

    const { mutate: updateDelivery, isPending: isUpdating } = usePutApiDeliveriesId({
        mutation: {
            onSuccess: () => {
                setEditModalOpen(false);
                refetch();
            }
        }
    });

    const handleEditClick = (order: any) => {
        if (order.deliveryDetails) {
            setSelectedDelivery(order.deliveryDetails);
            // Prepare the order list for the form (at least the one we're editing)
            const fullOrder = ordersData?.data?.find(o => o.orderID === order.orderId);
            setAssociatedOrders(fullOrder ? [fullOrder] : []);
            setEditModalOpen(true);
        }
    };

    const rawData = summaryResponse?.data || [];

    // Fallback to latest available date
    const activeDate = useMemo(() => {
        if (selectedDate && rawData.some(g => g.date === selectedDate)) {
            return selectedDate;
        }
        return rawData.length > 0 ? rawData[0].date : null;
    }, [selectedDate, rawData]);

    const activeGroup = useMemo(() => {
        return rawData.find(g => g.date === activeDate);
    }, [rawData, activeDate]);

    const filteredVehicles = useMemo(() => {
        if (!activeGroup) return [];
        if (!searchQuery) return activeGroup.vehicles;
        const lowerSearch = searchQuery.toLowerCase();
        return activeGroup.vehicles?.filter(v =>
            v.registrationNumber?.toLowerCase().includes(lowerSearch) ||
            v.vehicleType?.toLowerCase().includes(lowerSearch) ||
            v.orders?.some(o =>
                o.shopName?.toLowerCase().includes(lowerSearch) ||
                o.orderCode?.toLowerCase().includes(lowerSearch)
            )
        ) || [];
    }, [activeGroup, searchQuery]);

    const toggleVehicle = (vehicleId: number) => {
        setExpandedVehicles(prev => ({ ...prev, [vehicleId]: !prev[vehicleId] }));
    };

    if (isLoading) {
        return <Typography sx={{ p: 4, color: 'text.secondary' }}>Loading delivery routes...</Typography>;
    }

    if (!rawData.length) {
        return <Typography sx={{ p: 4, color: 'text.secondary' }}>No delivery routes assigned.</Typography>;
    }

    return (
        <Box sx={{ maxWidth: '1200px', mx: 'auto', p: 3 }}>
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                <Box>
                    <Typography variant="h4" fontWeight="bold" sx={{ color: 'white', mb: 0.5 }}>
                        Delivery Management
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        Track vehicle routes and shop deliveries in real-time
                    </Typography>
                </Box>

                {/* Search - Small & Sleek */}
                <TextField
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoComplete="off"
                    size="small"
                    sx={{
                        width: '240px',
                        '& .MuiOutlinedInput-root': {
                            bgcolor: 'rgba(255,255,255,0.03)',
                            borderRadius: 2,
                            '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
                            '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.2)' }
                        }
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon sx={{ color: 'text.secondary', fontSize: 18 }} />
                            </InputAdornment>
                        ),
                    }}
                />
            </Box>

            {/* Dates Bar */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4, overflowX: 'auto', pb: 1 }}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                        label="Select Date"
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
                                        color: 'white',
                                        borderRadius: 2,
                                        bgcolor: 'rgba(30, 41, 59, 0.5)',
                                        '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
                                        '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                                        width: '180px'
                                    },
                                    '& .MuiInputLabel-root': { color: 'text.secondary', fontSize: '0.85rem' }
                                }
                            }
                        }}
                    />
                </LocalizationProvider>

                <Box sx={{ height: '30px', width: '1px', bgcolor: 'rgba(255,255,255,0.1)', mx: 1 }} />

                {rawData.slice(0, 5).map(group => {
                    const isSelected = group.date === activeDate;
                    const parsedDate = group.date ? parseISO(group.date) : new Date();
                    return (
                        <Box
                            key={group.date}
                            onClick={() => setSelectedDate(group.date || null)}
                            sx={{
                                px: 2.5,
                                py: 0.8,
                                borderRadius: 2,
                                border: '1px solid',
                                borderColor: isSelected ? 'primary.main' : 'rgba(255,255,255,0.08)',
                                bgcolor: isSelected ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
                                color: isSelected ? 'white' : 'text.secondary',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                whiteSpace: 'nowrap',
                                '&:hover': {
                                    bgcolor: 'rgba(255,255,255,0.05)',
                                    color: 'white'
                                }
                            }}
                        >
                            <Typography variant="body2" fontWeight={isSelected ? 600 : 400} sx={{ fontSize: '0.825rem' }}>
                                {format(parsedDate, 'MMM d')}
                            </Typography>
                        </Box>
                    );
                })}
            </Box>


            {/* Active Date Header */}
            {activeDate && (
                <Typography variant="h6" fontWeight="bold" sx={{ color: 'white', mb: 2 }}>
                    {format(parseISO(activeDate), 'MMMM d')} Deliveries
                </Typography>
            )}

            {/* Vehicles List */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {filteredVehicles?.map(vehicle => {
                    const isExpanded = expandedVehicles[vehicle.vehicleId || 0];
                    const vId = vehicle.vehicleId || 0;
                    const pct = vehicle.progress || 0;
                    const isComplete = pct === 100;

                    return (
                        <Box
                            key={vId}
                            sx={{
                                border: '1px solid',
                                borderColor: isComplete ? 'success.dark' : 'rgba(255,255,255,0.12)',
                                borderRadius: 3,
                                bgcolor: '#1a1d22',
                                overflow: 'hidden',
                                transition: 'all 0.2s',
                            }}
                        >
                            {/* Summary Header */}
                            <Box
                                onClick={() => toggleVehicle(vId)}
                                sx={{
                                    p: 2.5,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    cursor: 'pointer',
                                    '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' }
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '40%' }}>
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
                                        <Typography variant="h6" fontWeight={700} sx={{ color: 'white', lineHeight: 1.2 }}>
                                            {vehicle.registrationNumber}
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                            {vehicle.vehicleType}
                                        </Typography>
                                    </Box>
                                </Box>

                                {/* Progress Section */}
                                <Box sx={{ flex: 1, px: 4 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>Delivery Progress</Typography>
                                        <Typography variant="caption" fontWeight={700} sx={{ color: 'white' }}>{pct}%</Typography>
                                    </Box>
                                    <LinearProgress
                                        variant="determinate"
                                        value={pct}
                                        color={isComplete ? 'success' : 'primary'}
                                        sx={{
                                            height: 6,
                                            borderRadius: 3,
                                            bgcolor: 'rgba(255,255,255,0.08)',
                                            '& .MuiLinearProgress-bar': { borderRadius: 3 }
                                        }}
                                    />
                                </Box>

                                {/* Stats & Expand */}
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, ml: 2 }}>
                                    <Box sx={{ textAlign: 'right' }}>
                                        <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5, color: 'text.secondary' }}>
                                            <StorefrontIcon sx={{ fontSize: 14 }} /> shops
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: isComplete ? 'success.main' : 'warning.main', fontWeight: 600 }}>
                                            {vehicle.totalDelivered} delivered • {(vehicle as any).totalBirds || 0} birds • {((vehicle as any).totalWeight || 0).toFixed(1)} kg
                                        </Typography>
                                    </Box>

                                    <Box sx={{
                                        width: 28, height: 28,
                                        borderRadius: 1.5,
                                        bgcolor: 'rgba(255,255,255,0.05)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        border: '1px solid rgba(255,255,255,0.1)'
                                    }}>
                                        {isExpanded ? <KeyboardArrowUpIcon fontSize="small" /> : <KeyboardArrowDownIcon fontSize="small" />}
                                    </Box>
                                </Box>
                            </Box>

                            <Collapse in={isExpanded}>
                                <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.08)', p: 0 }}>
                                    {vehicle.orders?.map((order, idx) => {
                                        const isOrdDelivered = order.status === 'Delivered';
                                        const delivery = order.deliveryDetails;
                                        const ordered = (order as any).orderDetails || [];
                                        const collected = delivery?.henDeliveries || [];

                                        // Merge to show comparative list
                                        const henTypes = Array.from(new Set([
                                            ...ordered.map((o: any) => o.henType),
                                            ...collected.map((c: any) => c.henType)
                                        ]));

                                        return (
                                            <Box
                                                key={order.orderId}
                                                sx={{
                                                    p: 2.5,
                                                    px: 3,
                                                    borderBottom: idx === (vehicle.orders?.length || 0) - 1 ? 'none' : '1px solid rgba(255,255,255,0.05)',
                                                    '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' }
                                                }}
                                            >
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                                    <Box>
                                                        <Typography variant="body1" fontWeight={700} sx={{ color: 'white', display: 'flex', alignItems: 'center' }}>
                                                            {order.shopName}
                                                            {isOrdDelivered && (
                                                                <CheckCircleIcon sx={{ fontSize: 16, color: 'success.main', ml: 1 }} />
                                                            )}
                                                        </Typography>
                                                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                                            {order.orderCode} • ₹{order.amount?.toLocaleString('en-IN') || 0}
                                                        </Typography>
                                                    </Box>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Tooltip title="Edit Delivery">
                                                            <IconButton
                                                                size="small"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleEditClick(order);
                                                                }}
                                                                sx={{ color: 'rgba(255,255,255,0.4)', '&:hover': { color: 'primary.main' } }}
                                                            >
                                                                <EditIcon fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                        <Chip
                                                            label={order.status}
                                                            size="small"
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
                                                        overflow: 'hidden',
                                                        border: '1px solid rgba(255,255,255,0.05)'
                                                    }}>
                                                        <Box sx={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1.5fr 1.5fr', p: 1, bgcolor: 'rgba(255,255,255,0.02)' }}>
                                                            <Typography sx={{ color: 'text.secondary', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase' }}>Item</Typography>
                                                            <Typography sx={{ color: 'text.secondary', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', textAlign: 'center' }}>Ordered</Typography>
                                                            <Typography sx={{ color: 'text.secondary', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', textAlign: 'center' }}>Collected</Typography>
                                                            <Typography sx={{ color: 'text.secondary', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', textAlign: 'center' }}>Pending</Typography>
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
                                                                    gridTemplateColumns: '2fr 1.5fr 1.5fr 1.5fr',
                                                                    p: 1.2,
                                                                    borderTop: '1px solid rgba(255,255,255,0.03)',
                                                                    '&:hover': { bgcolor: 'rgba(255,255,255,0.01)' }
                                                                }}>
                                                                    <Typography variant="body2" sx={{ color: 'white', fontWeight: 600 }}>
                                                                        {type.replace(/_/g, ' ')}
                                                                    </Typography>
                                                                    <Box sx={{ textAlign: 'center' }}>
                                                                        <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>{ordQty} birds</Typography>
                                                                        {ordWeight > 0 && <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.65rem' }}>{ordWeight}kg</Typography>}
                                                                    </Box>
                                                                    <Box sx={{ textAlign: 'center' }}>
                                                                        <Typography variant="body2" sx={{ color: colQty > 0 ? 'success.light' : 'text.disabled', fontSize: '0.75rem', fontWeight: colQty > 0 ? 600 : 400 }}>{colQty} birds</Typography>
                                                                        {colWeight > 0 && <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.65rem' }}>{colWeight}kg</Typography>}
                                                                    </Box>
                                                                    <Box sx={{ textAlign: 'center' }}>
                                                                        <Typography variant="body2" sx={{ color: pendQty > 0 ? 'warning.light' : 'success.main', fontSize: '0.75rem', fontWeight: 600 }}>
                                                                            {pendQty} birds
                                                                        </Typography>
                                                                        {pendWeight > 0 && <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.65rem' }}>{pendWeight}kg</Typography>}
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
                isSubmitting={isUpdating}
                onClose={() => setEditModalOpen(false)}
                onSubmit={(data) => {
                    if (selectedDelivery?.id) {
                        updateDelivery({ id: selectedDelivery.id, data: data as DeliveryInput });
                    }
                }}
            />
        </Box>
    );
};

export default DeliveryList;

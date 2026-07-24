import { type FC } from 'react';
import {
    Box,
    Typography,
    IconButton,
    Tooltip,
    Drawer,
    LinearProgress,
    Chip,
    Button,
    useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const formatCurrency = (value: number | undefined | null) =>
    `₹${Number(value ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}`;

const statusColorForProgress = (pct: number) =>
    (pct >= 100 ? '#22C55E' : pct > 50 ? '#6366F1' : '#F59E0B');

interface DeliveryDetailDrawerProps {
    vehicle: any | null;
    open: boolean;
    onClose: () => void;
    onEditOrder: (order: any) => void;
    onCollectClick: (order: any, vehicle: any) => void;
    onExpenseClick: (vehicle: any) => void;
}

// ─── Vehicle Detail Drawer (full order + hen-type breakdown — slides in from the right) ──
//
// Rendering is gated by `vehicle` (return null when absent) rather than `open` alone,
// and DeliveryList retains the last non-null vehicle in a ref so the drawer keeps its
// contents during the slide-out animation instead of flashing empty — same fix applied
// to the Collections shop drawer and the Fuel & Maintenance vehicle drawer.
const DeliveryDetailDrawer: FC<DeliveryDetailDrawerProps> = ({ vehicle, open, onClose, onEditOrder, onCollectClick, onExpenseClick }) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    if (!vehicle) { return null; }

    const pct = vehicle.progress || 0;
    const isComplete = pct >= 100;
    const statusColor = statusColorForProgress(pct);
    const orders = vehicle.orders || [];

    const stats: { label: string; value: string; color: string }[] = [
        { label: 'Shops', value: `${vehicle.totalDelivered ?? 0}/${vehicle.totalAssigned ?? 0}`, color: theme.palette.text.primary },
        { label: 'Birds', value: vehicle.totalBirds ? `${vehicle.totalBirds}/${vehicle.plannedBirds ?? 0}` : '—', color: theme.palette.success.main },
        { label: 'Collected', value: formatCurrency(vehicle.totalCollectedFromShops), color: theme.palette.success.main },
        { label: 'Expenses', value: formatCurrency(vehicle.totalExpenses), color: theme.palette.error.main },
    ];

    return (
        <Drawer
            anchor='right'
            open={open}
            onClose={onClose}
            sx={{ zIndex: theme.zIndex.modal - 1 }}
            PaperProps={{
                sx: {
                    width: { xs: '100%', md: '80%' },
                    height: '100%',
                    bgcolor: isDark ? 'rgba(15, 23, 42, 0.92)' : 'rgba(248, 250, 252, 0.98)',
                    backgroundImage: 'none',
                    backdropFilter: 'blur(18px)',
                    borderLeft: `3px solid ${statusColor}`,
                    display: 'flex',
                    flexDirection: 'column',
                },
            }}
        >
            {/* ── Sticky header: identity + metrics + action ── */}
            <Box
                sx={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 2,
                    px: { xs: 2, md: 3 },
                    pt: 2.5,
                    pb: 2,
                    borderBottom: '1px solid rgba(148, 163, 184, 0.18)',
                    bgcolor: isDark ? 'rgba(15, 23, 42, 0.6)' : 'rgba(255, 255, 255, 0.6)',
                    backdropFilter: 'blur(8px)',
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, mb: 2.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                        <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: statusColor, flexShrink: 0, boxShadow: `0 0 10px ${statusColor}88` }} />
                        <Box sx={{ minWidth: 0 }}>
                            <Typography sx={{ fontWeight: 900, fontSize: { xs: '1.1rem', md: '1.35rem' }, color: 'text.primary', lineHeight: 1.2, letterSpacing: '-0.02em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {vehicle.registrationNumber}
                            </Typography>
                            <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', fontWeight: 600 }}>
                                {[vehicle.vehicleType, vehicle.driverName].filter(Boolean).join(' · ')} · {orders.length} {orders.length === 1 ? 'order' : 'orders'}
                            </Typography>
                        </Box>
                    </Box>
                    <Tooltip title='Close'>
                        <IconButton onClick={onClose} sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary', bgcolor: 'rgba(148, 163, 184, 0.12)' } }}>
                            <CloseIcon />
                        </IconButton>
                    </Tooltip>
                </Box>

                {/* Metric tiles */}
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' }, gap: 1.25 }}>
                    {stats.map(s => (
                        <Box key={s.label} sx={{ px: 1.75, py: 1.25, borderRadius: '12px', bgcolor: isDark ? 'rgba(30, 41, 59, 0.5)' : 'rgba(255, 255, 255, 0.65)', border: '1px solid rgba(148, 163, 184, 0.16)' }}>
                            <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em', mb: 0.25 }}>
                                {s.label}
                            </Typography>
                            <Typography sx={{ fontWeight: 900, fontSize: '1rem', color: s.color, fontVariantNumeric: 'tabular-nums', lineHeight: 1.2 }}>
                                {s.value}
                            </Typography>
                        </Box>
                    ))}
                </Box>

                {/* Delivery progress */}
                <Box sx={{ mt: 1.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 0.5 }}>
                        <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
                            Delivery Progress
                        </Typography>
                        <Typography sx={{ fontSize: '0.85rem', fontWeight: 900, color: statusColor, fontVariantNumeric: 'tabular-nums' }}>
                            {pct}%
                        </Typography>
                    </Box>
                    <LinearProgress
                        variant='determinate'
                        value={pct}
                        sx={{ height: 7, borderRadius: 4, bgcolor: 'rgba(148, 163, 184, 0.18)', '& .MuiLinearProgress-bar': { borderRadius: 4, background: isComplete ? 'linear-gradient(90deg, #22C55E 0%, #4ADE80 100%)' : 'linear-gradient(90deg, #6366F1 0%, #A855F7 100%)' } }}
                    />
                </Box>

                {vehicle.poultryOrderId && (
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                        <Button
                            variant='contained'
                            startIcon={<AddIcon sx={{ fontSize: '1rem !important' }} />}
                            onClick={() => onExpenseClick(vehicle)}
                            sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '10px', px: 2.5, boxShadow: 'none', '&:hover': { boxShadow: '0 4px 12px rgba(99, 102, 241, 0.28)' } }}
                        >
                            {vehicle.expense ? 'Edit Expense' : 'Add Expense'}
                        </Button>
                    </Box>
                )}
            </Box>

            {/* ── Scrollable order list for this vehicle ── */}
            <Box sx={{ flex: 1, overflowY: 'auto', px: { xs: 1.5, md: 2.5 }, py: 2 }}>
                {orders.length === 0 ? (
                    <Box sx={{ py: 8, textAlign: 'center' }}>
                        <Typography variant='body1' color='text.secondary' fontWeight={600}>
                            No orders for this vehicle.
                        </Typography>
                    </Box>
                ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                        {orders.map((order: any) => {
                            const isOrdDelivered = order.status === 'Delivered';
                            const delivery = order.deliveryDetails;
                            const collected = (delivery?.henDeliveries as any) || [];
                            const ordered = order.orderDetails || [];
                            const henTypes = Array.from(new Set([
                                ...ordered.map((o: any) => o.henType),
                                ...collected.map((c: any) => c.henType),
                            ]));

                            return (
                                <Box
                                    key={order.orderId}
                                    sx={{
                                        p: 1.5,
                                        border: '1px solid rgba(148, 163, 184, 0.14)',
                                        borderRadius: '12px',
                                        bgcolor: isOrdDelivered ? 'rgba(76, 175, 80, 0.04)' : 'rgba(148, 163, 184, 0.04)',
                                    }}
                                >
                                    {/* Order header: shop + code + amount + status + actions */}
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 0.75, mb: 1, flexWrap: 'wrap' }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flex: 1, minWidth: 0, flexWrap: 'wrap' }}>
                                            <Typography variant='body2' fontWeight={700} sx={{ color: 'text.primary' }}>
                                                {order.shopName}
                                            </Typography>
                                            {isOrdDelivered && <CheckCircleIcon sx={{ fontSize: 14, color: 'success.main' }} />}
                                            <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                                                {order.orderCode}
                                            </Typography>
                                            {order.totalCollected > 0 && (
                                                <Typography variant='caption' sx={{ color: 'success.light', fontWeight: 600 }}>
                                                    {formatCurrency(order.totalCollected)}
                                                </Typography>
                                            )}
                                        </Box>

                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                                            <Chip
                                                label={order.status}
                                                size='small'
                                                color={isOrdDelivered ? 'success' : 'warning'}
                                                sx={{ fontWeight: 700, fontSize: '0.65rem', height: 20, flexShrink: 0 }}
                                            />
                                            <Tooltip title={collected.length > 0 ? 'Edit Delivery' : 'Add Delivery'}>
                                                <Box
                                                    onClick={() => onEditOrder(order)}
                                                    sx={{
                                                        px: 0.75,
                                                        py: 0.35,
                                                        borderRadius: '6px',
                                                        border: '1px solid rgba(148, 163, 184, 0.2)',
                                                        bgcolor: collected.length > 0 ? 'rgba(148, 163, 184, 0.06)' : 'rgba(76, 175, 80, 0.08)',
                                                        cursor: 'pointer',
                                                        '&:hover': { bgcolor: 'rgba(99, 102, 241, 0.1)' },
                                                        transition: 'all 0.2s',
                                                        flexShrink: 0,
                                                    }}
                                                >
                                                    <Typography sx={{ color: collected.length > 0 ? 'text.secondary' : 'success.main', fontSize: '0.68rem', fontWeight: 600 }}>
                                                        {collected.length > 0 ? '✏️ Edit' : '➕ Add'}
                                                    </Typography>
                                                </Box>
                                            </Tooltip>
                                            {isOrdDelivered && (
                                                <Tooltip title={order.collectionRecord ? 'Edit Payment' : 'Record Payment'}>
                                                    <Box
                                                        onClick={() => onCollectClick(order, vehicle)}
                                                        sx={{
                                                            px: 0.75,
                                                            py: 0.35,
                                                            borderRadius: '6px',
                                                            border: order.collectionRecord ? '1px solid rgba(255,193,7,0.4)' : '1px solid rgba(76,175,80,0.4)',
                                                            bgcolor: order.collectionRecord ? 'rgba(255,193,7,0.08)' : 'rgba(76,175,80,0.08)',
                                                            cursor: 'pointer',
                                                            '&:hover': { bgcolor: order.collectionRecord ? 'rgba(255,193,7,0.18)' : 'rgba(76,175,80,0.18)' },
                                                            transition: 'all 0.2s',
                                                            flexShrink: 0,
                                                        }}
                                                    >
                                                        <Typography sx={{ color: order.collectionRecord ? 'warning.light' : 'success.light', fontSize: '0.68rem', fontWeight: 600 }}>
                                                            {order.collectionRecord ? '✏️ Pay' : '💰 Pay'}
                                                        </Typography>
                                                    </Box>
                                                </Tooltip>
                                            )}
                                        </Box>
                                    </Box>

                                    {/* Hen-type comparison: ordered vs delivered vs pending */}
                                    {henTypes.length > 0 && (
                                        <Box sx={{ bgcolor: 'rgba(0,0,0,0.2)', borderRadius: '8px', overflow: 'auto', border: '1px solid rgba(148, 163, 184, 0.12)' }}>
                                            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: '2fr 1fr 1fr 1fr' }, p: 0.75, bgcolor: 'rgba(255,255,255,0.02)' }}>
                                                <Typography sx={{ color: 'text.secondary', fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase' }}>Type</Typography>
                                                <Typography sx={{ color: 'text.secondary', fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', textAlign: 'center', display: { xs: 'none', sm: 'block' } }}>Ordered</Typography>
                                                <Typography sx={{ color: 'text.secondary', fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', textAlign: 'center' }}>Delivered</Typography>
                                                <Typography sx={{ color: 'text.secondary', fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', textAlign: 'center', display: { xs: 'none', sm: 'block' } }}>Pending</Typography>
                                            </Box>
                                            {henTypes.map((type: any) => {
                                                const ord = ordered.find((o: any) => o.henType === type);
                                                const col = collected.find((c: any) => c.henType === type);
                                                const ordQty = ord?.birdCount || 0;
                                                const colQty = col?.quantity || 0;
                                                const pendQty = Math.max(0, ordQty - colQty);
                                                const ordWeight = ord?.weightKg || 0;
                                                const colWeight = col?.totalWeightKg || 0;
                                                const pendWeight = Math.max(0, ordWeight - colWeight);

                                                return (
                                                    <Box key={type} sx={{
                                                        display: 'grid',
                                                        gridTemplateColumns: { xs: '1fr 1fr', sm: '2fr 1fr 1fr 1fr' },
                                                        p: 0.75,
                                                        borderTop: '1px solid rgba(148, 163, 184, 0.08)',
                                                        '&:hover': { bgcolor: 'rgba(148, 163, 184, 0.04)' },
                                                    }}>
                                                        <Typography variant='caption' sx={{ color: 'text.primary', fontWeight: 600, fontSize: '0.75rem' }}>
                                                            {type.replace(/_/g, ' ')}
                                                        </Typography>
                                                        <Box sx={{ textAlign: 'center', display: { xs: 'none', sm: 'block' } }}>
                                                            <Typography variant='caption' sx={{ color: 'text.secondary', fontSize: '0.70rem' }}>{ordQty} birds</Typography>
                                                            {ordWeight > 0 && <Typography variant='caption' sx={{ color: 'text.disabled', fontSize: '0.62rem', display: 'block' }}>{ordWeight.toFixed(1)}kg</Typography>}
                                                        </Box>
                                                        <Box sx={{ textAlign: 'center' }}>
                                                            <Typography variant='caption' sx={{ color: colQty > 0 ? 'success.light' : 'text.disabled', fontSize: '0.70rem', fontWeight: colQty > 0 ? 600 : 400 }}>{colQty} birds</Typography>
                                                            {colWeight > 0 && <Typography variant='caption' sx={{ color: 'text.secondary', fontSize: '0.62rem', display: 'block' }}>{colWeight.toFixed(1)}kg</Typography>}
                                                        </Box>
                                                        <Box sx={{ textAlign: 'center', display: { xs: 'none', sm: 'block' } }}>
                                                            <Typography variant='caption' sx={{ color: pendQty > 0 ? 'warning.light' : 'success.main', fontSize: '0.70rem', fontWeight: 600 }}>{pendQty} birds</Typography>
                                                            {pendWeight > 0 && <Typography variant='caption' sx={{ color: 'text.secondary', fontSize: '0.62rem', display: 'block' }}>{pendWeight.toFixed(1)}kg</Typography>}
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
                )}
            </Box>
        </Drawer>
    );
};

export default DeliveryDetailDrawer;

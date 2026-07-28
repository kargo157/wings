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
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const formatCurrency = (value: number | undefined | null) =>
    `₹${Number(value ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}`;

const statusColorForProgress = (pct: number) =>
    (pct >= 100 ? '#22C55E' : pct > 50 ? '#6366F1' : '#F59E0B');

const TABLE_BORDER = 'rgba(148, 163, 184, 0.08)';

interface DeliveryDetailDrawerProps {
    vehicle: any | null;
    open: boolean;
    onClose: () => void;
    onEditOrder: (order: any) => void;
    onCollectClick: (order: any, vehicle: any) => void;
    onExpenseClick: (vehicle: any) => void;
}

// ─── Order Row — one order per row; hen types stack as sub-lines within a cell ──

interface OrderRowProps {
    order: any;
    vehicle: any;
    onEditOrder: (order: any) => void;
    onCollectClick: (order: any, vehicle: any) => void;
}

const OrderRow: FC<OrderRowProps> = ({ order, vehicle, onEditOrder, onCollectClick }) => {
    const isOrdDelivered = order.status === 'Delivered';
    const delivery = order.deliveryDetails;
    const collected = (delivery?.henDeliveries as any) || [];
    const ordered = order.orderDetails || [];
    const henTypes: (string | null)[] = Array.from(new Set([
        ...ordered.map((o: any) => o.henType),
        ...collected.map((c: any) => c.henType),
    ]));
    const rows = henTypes.length > 0 ? henTypes : [null];

    return (
        <TableRow sx={{ '&:hover': { bgcolor: 'rgba(148, 163, 184, 0.05)' } }}>
            {/* Shop */}
            <TableCell sx={{ borderColor: TABLE_BORDER, verticalAlign: 'top', py: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.8rem', color: 'text.primary' }}>
                        {order.shopName}
                    </Typography>
                    {isOrdDelivered && <CheckCircleIcon sx={{ fontSize: 13, color: 'success.main' }} />}
                </Box>
                <Typography sx={{ fontSize: '0.66rem', color: 'text.secondary' }}>{order.orderCode}</Typography>
            </TableCell>

            {/* Type */}
            <TableCell sx={{ borderColor: TABLE_BORDER, verticalAlign: 'top', py: 1 }}>
                {rows.map((type, i) => (
                    <Typography
                        key={type ?? i}
                        variant='caption'
                        sx={{ display: 'block', color: 'text.primary', fontWeight: 600, fontSize: '0.75rem', mb: i < rows.length - 1 ? 0.75 : 0 }}
                    >
                        {type ? type.replace(/_/g, ' ') : '—'}
                    </Typography>
                ))}
            </TableCell>

            {/* Ordered */}
            <TableCell align='center' sx={{ borderColor: TABLE_BORDER, verticalAlign: 'top', py: 1, display: { xs: 'none', sm: 'table-cell' } }}>
                {rows.map((type, i) => {
                    const ord = type ? ordered.find((o: any) => o.henType === type) : null;
                    const ordQty = ord?.birdCount || 0;
                    const ordWeight = ord?.weightKg || 0;
                    return (
                        <Box key={type ?? i} sx={{ mb: i < rows.length - 1 ? 0.75 : 0 }}>
                            <Typography variant='caption' sx={{ display: 'block', color: 'text.secondary', fontSize: '0.72rem' }}>{ordQty} birds</Typography>
                            {ordWeight > 0 && <Typography variant='caption' sx={{ display: 'block', color: 'text.disabled', fontSize: '0.62rem' }}>{ordWeight.toFixed(1)}kg</Typography>}
                        </Box>
                    );
                })}
            </TableCell>

            {/* Delivered */}
            <TableCell align='center' sx={{ borderColor: TABLE_BORDER, verticalAlign: 'top', py: 1 }}>
                {rows.map((type, i) => {
                    const col = type ? collected.find((c: any) => c.henType === type) : null;
                    const colQty = col?.quantity || 0;
                    const colWeight = col?.totalWeightKg || 0;
                    return (
                        <Box key={type ?? i} sx={{ mb: i < rows.length - 1 ? 0.75 : 0 }}>
                            <Typography variant='caption' sx={{ display: 'block', color: colQty > 0 ? 'success.light' : 'text.disabled', fontWeight: colQty > 0 ? 600 : 400, fontSize: '0.72rem' }}>{colQty} birds</Typography>
                            {colWeight > 0 && <Typography variant='caption' sx={{ display: 'block', color: 'text.secondary', fontSize: '0.62rem' }}>{colWeight.toFixed(1)}kg</Typography>}
                        </Box>
                    );
                })}
            </TableCell>

            {/* Pending */}
            <TableCell align='center' sx={{ borderColor: TABLE_BORDER, verticalAlign: 'top', py: 1, display: { xs: 'none', sm: 'table-cell' } }}>
                {rows.map((type, i) => {
                    const ord = type ? ordered.find((o: any) => o.henType === type) : null;
                    const col = type ? collected.find((c: any) => c.henType === type) : null;
                    const ordQty = ord?.birdCount || 0;
                    const colQty = col?.quantity || 0;
                    const pendQty = Math.max(0, ordQty - colQty);
                    const ordWeight = ord?.weightKg || 0;
                    const colWeight = col?.totalWeightKg || 0;
                    const pendWeight = Math.max(0, ordWeight - colWeight);
                    return (
                        <Box key={type ?? i} sx={{ mb: i < rows.length - 1 ? 0.75 : 0 }}>
                            <Typography variant='caption' sx={{ display: 'block', color: pendQty > 0 ? 'warning.light' : 'success.main', fontWeight: 600, fontSize: '0.72rem' }}>{pendQty} birds</Typography>
                            {pendWeight > 0 && <Typography variant='caption' sx={{ display: 'block', color: 'text.secondary', fontSize: '0.62rem' }}>{pendWeight.toFixed(1)}kg</Typography>}
                        </Box>
                    );
                })}
            </TableCell>

            {/* Amount */}
            <TableCell align='right' sx={{ borderColor: TABLE_BORDER, verticalAlign: 'top', py: 1 }}>
                <Typography sx={{ fontWeight: 700, fontSize: '0.8rem', color: order.amount ? 'text.primary' : 'text.disabled', fontVariantNumeric: 'tabular-nums' }}>
                    {order.amount ? formatCurrency(order.amount) : '—'}
                </Typography>
                {order.totalCollected > 0 && (
                    <Typography variant='caption' sx={{ display: 'block', color: 'success.light', fontWeight: 600, fontSize: '0.66rem' }}>
                        {formatCurrency(order.totalCollected)} collected
                    </Typography>
                )}
            </TableCell>

            {/* Status */}
            <TableCell sx={{ borderColor: TABLE_BORDER, verticalAlign: 'top', py: 1 }}>
                <Chip
                    label={order.status}
                    size='small'
                    color={isOrdDelivered ? 'success' : 'warning'}
                    sx={{ fontWeight: 700, fontSize: '0.65rem', height: 20 }}
                />
            </TableCell>

            {/* Actions */}
            <TableCell align='center' sx={{ borderColor: TABLE_BORDER, verticalAlign: 'top', py: 1 }}>
                <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                    <Button
                        size='small'
                        onClick={() => onEditOrder(order)}
                        variant='outlined'
                        color={collected.length > 0 ? 'primary' : 'success'}
                        sx={{
                            textTransform: 'none',
                            fontWeight: 700,
                            fontSize: '0.72rem',
                            py: 0.25,
                            px: 1.25,
                            borderRadius: '8px',
                            minWidth: '95px',
                        }}
                    >
                        {collected.length > 0 ? 'Edit Delivery' : 'Add Delivery'}
                    </Button>
                    {isOrdDelivered && (() => {
                        const isRecordVerified = order.collectionRecord?.status === 'Verified';
                        const label = !order.collectionRecord
                            ? 'Record Payment'
                            : isRecordVerified ? 'View Payment' : 'Edit Payment';
                        return (
                            <Button
                                size='small'
                                onClick={() => onCollectClick(order, vehicle)}
                                variant='outlined'
                                color={!order.collectionRecord ? 'success' : isRecordVerified ? 'info' : 'warning'}
                                sx={{
                                    textTransform: 'none',
                                    fontWeight: 700,
                                    fontSize: '0.72rem',
                                    py: 0.25,
                                    px: 1.25,
                                    borderRadius: '8px',
                                    minWidth: '105px',
                                }}
                            >
                                {label}
                            </Button>
                        );
                    })()}
                </Box>
            </TableCell>
        </TableRow>
    );
};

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

    // Sinkage is computed by the API from the purchases this trip carried
    // (loaded at the farm vs delivered to shops) — displayed here, never recomputed
    const sinkageKg = Number(vehicle.sinkageWeightKg ?? 0);
    const sinkagePct = Number(vehicle.sinkagePercent ?? 0);

    const stats: { label: string; value: string; hint?: string; color: string }[] = [
        { label: 'Shops', value: `${vehicle.totalDelivered ?? 0}/${vehicle.totalAssigned ?? 0}`, color: theme.palette.text.primary },
        { label: 'Birds', value: vehicle.totalBirds ? `${vehicle.totalBirds}/${vehicle.plannedBirds ?? 0}` : '—', color: theme.palette.success.main },
        {
            label: 'Sinkage',
            value: `${sinkageKg.toFixed(1)}kg`,
            hint: vehicle.loadedWeightKg ? `${sinkagePct}% of ${Number(vehicle.loadedWeightKg).toFixed(1)}kg loaded` : undefined,
            color: sinkageKg > 0 ? theme.palette.error.main : theme.palette.text.secondary,
        },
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
                            {s.hint && (
                                <Typography sx={{ fontSize: '0.58rem', color: 'text.secondary', fontWeight: 600, mt: 0.25 }}>
                                    {s.hint}
                                </Typography>
                            )}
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
            <Box sx={{ flex: 1, overflowY: 'auto', px: { xs: 1, md: 2 }, py: 2 }}>
                {orders.length === 0 ? (
                    <Box sx={{ py: 8, textAlign: 'center' }}>
                        <Typography variant='body1' color='text.secondary' fontWeight={600}>
                            No orders for this vehicle.
                        </Typography>
                    </Box>
                ) : (
                    <TableContainer sx={{ overflowX: 'auto' }}>
                        <Table size='small' sx={{ minWidth: 760 }}>
                            <TableHead>
                                <TableRow sx={{ bgcolor: 'rgba(148, 163, 184, 0.06)' }}>
                                    {['Shop', 'Type', 'Ordered', 'Delivered', 'Pending', 'Amount', 'Status', ''].map((h, i) => (
                                        <TableCell
                                            key={h || `hdr-${i}`}
                                            align={h === 'Amount' ? 'right' : (h === 'Ordered' || h === 'Delivered' || h === 'Pending' || h === '') ? 'center' : 'left'}
                                            sx={{
                                                color: 'text.secondary',
                                                fontSize: '0.66rem',
                                                fontWeight: 700,
                                                textTransform: 'uppercase',
                                                letterSpacing: 0.5,
                                                py: 1,
                                                borderColor: 'rgba(148, 163, 184, 0.14)',
                                                display: (h === 'Ordered' || h === 'Pending') ? { xs: 'none', sm: 'table-cell' } : 'table-cell',
                                            }}
                                        >
                                            {h}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {orders.map((order: any) => (
                                    <OrderRow
                                        key={order.orderId}
                                        order={order}
                                        vehicle={vehicle}
                                        onEditOrder={onEditOrder}
                                        onCollectClick={onCollectClick}
                                    />
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </Box>
        </Drawer>
    );
};

export default DeliveryDetailDrawer;

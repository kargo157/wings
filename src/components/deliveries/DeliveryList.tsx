import { useState, useMemo, type FC } from 'react';
import {
    Box,
    Typography,
    LinearProgress,
    InputAdornment,
    TextField,
    Collapse,
    Chip,
    Divider,
    Stack,
    useTheme,
    IconButton,
    Tooltip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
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

// ─── Compact ledger grid layout ─────────────────────────────────────────────

const ROW_GRID = 'minmax(200px, 2fr) minmax(120px, 1.2fr) minmax(140px, 1.4fr) minmax(110px, 1.1fr) 120px 90px 80px';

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
        {['Vehicle', 'Driver', 'Progress', 'Shops / Birds', 'Status', ''].map((h, i) => (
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

// ─── Vehicle Row (compact ledger line) ─────────────────────────────────────

interface VehicleRowProps {
    vehicle: any;
    isExpanded: boolean;
    onToggle: () => void;
    onEditOrder: (order: any) => void;
    onCollectClick: (order: any, vehicle: any) => void;
    onExpenseClick: (vehicle: any) => void;
}

const VehicleRow: FC<VehicleRowProps> = ({
    vehicle,
    isExpanded,
    onToggle,
    onEditOrder,
    onCollectClick,
    onExpenseClick,
}) => {
    const pct = vehicle.progress || 0;
    const isComplete = pct === 100;
    const statusColor = isComplete ? '#22C55E' : pct > 50 ? '#6366F1' : '#F59E0B';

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

    const chevron = (
        <IconButton size='small' onClick={onToggle} sx={{ color: 'text.secondary' }}>
            {isExpanded ? <ExpandLessIcon fontSize='small' /> : <ExpandMoreIcon fontSize='small' />}
        </IconButton>
    );

    return (
        <Box
            sx={{
                borderLeft: `3px solid ${statusColor}`,
                borderBottom: '1px solid rgba(148, 163, 184, 0.12)',
                bgcolor: isExpanded ? 'rgba(99, 102, 241, 0.04)' : 'transparent',
                transition: 'background 0.15s',
                '&:last-of-type': { borderBottom: 'none' },
            }}
        >
            {/* ── Desktop: compact ledger row ── */}
            <Box
                onClick={onToggle}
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

                {/* Shops / Birds / Weight */}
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

                {/* Expense Button */}
                {vehicle.poultryOrderId && (
                    <Tooltip title={(vehicle as any).expense ? 'Edit Expense' : 'Add Expense'}>
                        <Box
                            onClick={(e) => {
                                e.stopPropagation();
                                onExpenseClick(vehicle);
                            }}
                            sx={{
                                px: 0.75,
                                py: 0.4,
                                borderRadius: '6px',
                                border: (vehicle as any).expense ? '1px solid rgba(76, 175, 80, 0.3)' : '1px solid rgba(148, 163, 184, 0.2)',
                                bgcolor: (vehicle as any).expense ? 'rgba(76, 175, 80, 0.08)' : 'rgba(148, 163, 184, 0.06)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 0.3,
                                '&:hover': { bgcolor: (vehicle as any).expense ? 'rgba(76, 175, 80, 0.16)' : 'rgba(148, 163, 184, 0.12)' },
                                transition: 'all 0.2s',
                            }}
                        >
                            <Typography sx={{ color: (vehicle as any).expense ? 'success.light' : 'text.secondary', fontSize: '0.65rem', fontWeight: 600 }}>
                                {(vehicle as any).expense ? '✅ Exp' : '+ Exp'}
                            </Typography>
                        </Box>
                    </Tooltip>
                )}

                {/* Expand */}
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    {chevron}
                </Box>
            </Box>

            {/* ── Mobile: compact stacked card ── */}
            <Box
                onClick={onToggle}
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
                    {chevron}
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
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Chip
                                label={isComplete ? 'Complete' : 'In Progress'}
                                size='small'
                                color={isComplete ? 'success' : 'warning'}
                                sx={{ fontWeight: 700, fontSize: '0.65rem', height: 20 }}
                            />
                            {vehicle.poultryOrderId && (
                                <Tooltip title={(vehicle as any).expense ? 'Edit Expense' : 'Add Expense'}>
                                    <Box
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onExpenseClick(vehicle);
                                        }}
                                        sx={{
                                            px: 0.5,
                                            py: 0.25,
                                            borderRadius: '6px',
                                            border: (vehicle as any).expense ? '1px solid rgba(76, 175, 80, 0.3)' : '1px solid rgba(148, 163, 184, 0.2)',
                                            bgcolor: (vehicle as any).expense ? 'rgba(76, 175, 80, 0.08)' : 'rgba(148, 163, 184, 0.06)',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: 0.2,
                                            '&:hover': { bgcolor: (vehicle as any).expense ? 'rgba(76, 175, 80, 0.16)' : 'rgba(148, 163, 184, 0.12)' },
                                            transition: 'all 0.2s',
                                        }}
                                    >
                                        <Typography sx={{ color: (vehicle as any).expense ? 'success.light' : 'text.secondary', fontSize: '0.60rem', fontWeight: 600 }}>
                                            {(vehicle as any).expense ? '✅' : '+'}
                                        </Typography>
                                    </Box>
                                </Tooltip>
                            )}
                        </Box>
                    </Box>
                </Box>
            </Box>

            {/* ── Expandable details ── */}
            <Collapse in={isExpanded}>
                <Divider sx={{ borderColor: 'rgba(148, 163, 184, 0.14)' }} />
                <Box sx={{ px: 0, py: 2 }}>
                    {/* Ultra-Compact Summary: Single Line */}
                    {((vehicle as any).totalCollectedFromShops > 0 || (vehicle as any).totalExpenses > 0 || vehicle.totalBirds) && (
                        <Box sx={{ px: 2.5, mb: 0.75 }}>
                            <Box sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                gap: 1,
                                p: 0.75,
                                bgcolor: 'rgba(99, 102, 241, 0.04)',
                                borderRadius: '8px',
                                border: '1px solid rgba(99, 102, 241, 0.12)',
                                fontSize: '0.75rem',
                                width: '100%',
                            }}>
                                {((vehicle as any).totalCollectedFromShops > 0 || (vehicle as any).totalExpenses > 0) && (
                                    <>
                                        <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'baseline' }}>
                                            <Typography sx={{ fontSize: '0.65rem', color: 'text.secondary', fontWeight: 700, minWidth: 'fit-content' }}>💰</Typography>
                                            <Box>
                                                <Typography sx={{ fontSize: '0.65rem', color: 'text.secondary', fontWeight: 600 }}>Collected</Typography>
                                                <Typography sx={{ fontWeight: 700, fontSize: '0.80rem', color: '#4ade80', lineHeight: 1 }}>
                                                    ₹{Number((vehicle as any).totalCollectedFromShops || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'baseline' }}>
                                            <Typography sx={{ fontSize: '0.65rem', color: 'text.secondary', fontWeight: 700, minWidth: 'fit-content' }}>🧾</Typography>
                                            <Box>
                                                <Typography sx={{ fontSize: '0.65rem', color: 'text.secondary', fontWeight: 600 }}>Exp</Typography>
                                                <Typography sx={{ fontWeight: 700, fontSize: '0.80rem', color: '#f87171', lineHeight: 1 }}>
                                                    −₹{Number((vehicle as any).totalExpenses || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'baseline' }}>
                                            <Typography sx={{ fontSize: '0.65rem', color: 'text.secondary', fontWeight: 700, minWidth: 'fit-content' }}>📤</Typography>
                                            <Box>
                                                <Typography sx={{ fontSize: '0.65rem', color: 'text.secondary', fontWeight: 600 }}>Net</Typography>
                                                <Typography sx={{ fontWeight: 700, fontSize: '0.80rem', color: 'warning.light', lineHeight: 1 }}>
                                                    ₹{Number((vehicle as any).netHandover || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </>
                                )}
                                {vehicle.totalBirds && (
                                    <>
                                        <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'baseline' }}>
                                            <Typography sx={{ fontSize: '0.65rem', color: 'text.secondary', fontWeight: 700, minWidth: 'fit-content' }}>🐔</Typography>
                                            <Box>
                                                <Typography sx={{ fontSize: '0.65rem', color: 'text.secondary', fontWeight: 600 }}>Birds</Typography>
                                                <Typography sx={{ fontWeight: 700, fontSize: '0.80rem', color: 'success.main', lineHeight: 1 }}>
                                                    {vehicle.totalBirds} / {vehicle.plannedBirds}
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 0.5, alignItems: 'baseline' }}>
                                            <Typography sx={{ fontSize: '0.65rem', color: 'text.secondary', fontWeight: 700, minWidth: 'fit-content' }}>⚖️</Typography>
                                            <Box>
                                                <Typography sx={{ fontSize: '0.65rem', color: 'text.secondary', fontWeight: 600 }}>Wt</Typography>
                                                <Typography sx={{ fontWeight: 700, fontSize: '0.80rem', color: 'success.main', lineHeight: 1 }}>
                                                    {(vehicle.totalWeight || 0).toFixed(1)} / {((vehicle.plannedWeight || 0).toFixed(1))}kg
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </>
                                )}
                            </Box>
                        </Box>
                    )}

                    {/* Orders (Collapsible) */}
                    <Box sx={{ px: 2.5, mb: 0.75 }}>
                        <Typography variant='caption' color='primary' fontWeight={700} sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.70rem' }}>
                            Orders ({vehicle.orders?.length || 0})
                        </Typography>
                        {vehicle.orders && vehicle.orders.length > 0 ? (
                            <Box sx={{ mt: 1.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                {vehicle.orders.map((order: any) => {
                                    const isOrdDelivered = order.status === 'Delivered';
                                    const delivery = order.deliveryDetails;
                                    const collected = (delivery?.henDeliveries as any) || [];

                                    return (
                                        <Box
                                            key={order.orderId}
                                            sx={{
                                                p: 1,
                                                border: '1px solid rgba(148, 163, 184, 0.12)',
                                                borderRadius: '8px',
                                                bgcolor: isOrdDelivered ? 'rgba(76, 175, 80, 0.04)' : 'rgba(148, 163, 184, 0.04)',
                                                '&:hover': { bgcolor: isOrdDelivered ? 'rgba(76, 175, 80, 0.08)' : 'rgba(148, 163, 184, 0.08)' },
                                                mb: 0.75,
                                            }}
                                        >
                                            {/* Order header: Shop + ID + Amount in single line + Status + Actions */}
                                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 0.75, mb: 0.5, flexWrap: 'wrap' }}>
                                                {/* Left: Shop name + ID + Amount */}
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flex: 1, minWidth: 0 }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                        <Typography variant='caption' fontWeight={700} sx={{ color: 'text.primary', fontSize: '0.78rem' }}>
                                                            {order.shopName}
                                                        </Typography>
                                                        {isOrdDelivered && <CheckCircleIcon sx={{ fontSize: 12, color: 'success.main' }} />}
                                                    </Box>
                                                    <Typography variant='caption' sx={{ color: 'text.secondary', fontSize: '0.65rem' }}>
                                                        {order.orderCode}
                                                    </Typography>
                                                    {(order as any).totalCollected > 0 && (
                                                        <Typography variant='caption' sx={{ color: 'success.light', fontSize: '0.65rem', fontWeight: 600 }}>
                                                            ₹{Number((order as any).totalCollected).toLocaleString()}
                                                        </Typography>
                                                    )}
                                                </Box>

                                                {/* Right: Status + Actions */}
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                    <Chip
                                                        label={order.status}
                                                        size='small'
                                                        color={isOrdDelivered ? 'success' : 'warning'}
                                                        sx={{ fontWeight: 700, fontSize: '0.62rem', height: 18, flexShrink: 0 }}
                                                    />
                                                    {/* Action Buttons with Labels */}
                                                    <Tooltip title={collected.length > 0 ? 'Edit Delivery' : 'Add Delivery'}>
                                                        <Box
                                                            onClick={() => onEditOrder(order)}
                                                            sx={{
                                                                px: 0.6,
                                                                py: 0.3,
                                                                borderRadius: '6px',
                                                                border: '1px solid rgba(148, 163, 184, 0.2)',
                                                                bgcolor: collected.length > 0 ? 'rgba(148, 163, 184, 0.06)' : 'rgba(76, 175, 80, 0.08)',
                                                                cursor: 'pointer',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: 0.3,
                                                                '&:hover': { bgcolor: 'rgba(99, 102, 241, 0.1)' },
                                                                transition: 'all 0.2s',
                                                                flexShrink: 0,
                                                            }}
                                                        >
                                                            <Typography sx={{ color: collected.length > 0 ? 'text.secondary' : 'success.main', fontSize: '0.65rem', fontWeight: 600 }}>
                                                                {collected.length > 0 ? '✏️ Edit' : '➕ Add'}
                                                            </Typography>
                                                        </Box>
                                                    </Tooltip>
                                                    {isOrdDelivered && (
                                                        <Tooltip title={(order as any).collectionRecord ? 'Edit Payment' : 'Record Payment'}>
                                                            <Box
                                                                onClick={() => onCollectClick(order, vehicle)}
                                                                sx={{
                                                                    px: 0.6,
                                                                    py: 0.3,
                                                                    borderRadius: '6px',
                                                                    border: (order as any).collectionRecord ? '1px solid rgba(255,193,7,0.4)' : '1px solid rgba(76,175,80,0.4)',
                                                                    bgcolor: (order as any).collectionRecord ? 'rgba(255,193,7,0.08)' : 'rgba(76,175,80,0.08)',
                                                                    cursor: 'pointer',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: 0.3,
                                                                    '&:hover': {
                                                                        bgcolor: (order as any).collectionRecord ? 'rgba(255,193,7,0.18)' : 'rgba(76,175,80,0.18)',
                                                                    },
                                                                    transition: 'all 0.2s',
                                                                    flexShrink: 0,
                                                                }}
                                                            >
                                                                <Typography sx={{
                                                                    color: (order as any).collectionRecord ? 'warning.light' : 'success.light',
                                                                    fontSize: '0.65rem',
                                                                    fontWeight: 600,
                                                                }}>
                                                                    {(order as any).collectionRecord ? '✏️ Pay' : '💰 Pay'}
                                                                </Typography>
                                                            </Box>
                                                        </Tooltip>
                                                    )}
                                                </Box>
                                            </Box>

                                            {/* Hen Types Comparison Table */}
                                            {(() => {
                                                const ordered = (order as any).orderDetails || [];
                                                const henTypes = Array.from(new Set([
                                                    ...ordered.map((o: any) => o.henType),
                                                    ...collected.map((c: any) => c.henType),
                                                ]));

                                                return henTypes.length > 0 ? (
                                                    <Box sx={{
                                                        mb: 1,
                                                        bgcolor: 'rgba(0,0,0,0.2)',
                                                        borderRadius: '8px',
                                                        overflow: 'auto',
                                                        border: '1px solid rgba(148, 163, 184, 0.12)',
                                                    }}>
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
                                                ) : null;
                                            })()}
                                        </Box>
                                    );
                                })}
                            </Box>
                        ) : (
                            <Typography variant='caption' sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}>
                                No orders for this vehicle.
                            </Typography>
                        )}
                    </Box>

                </Box>
            </Collapse>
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
    const [expandedVehicles, setExpandedVehicles] = useState<Record<string, boolean>>({});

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
        if (selectedDate && rawData.some(g => g.date === selectedDate)) return selectedDate;
        return rawData.length > 0 ? rawData[0].date : null;
    }, [selectedDate, rawData]);

    const activeGroup = useMemo(() => rawData.find(g => g.date === activeDate), [rawData, activeDate]);

    const filteredVehicles = useMemo(() => {
        if (!activeGroup) return [];
        if (!searchQuery) return activeGroup.vehicles || [];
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

    const toggleVehicle = (tripId: string) => {
        setExpandedVehicles(prev => ({ ...prev, [tripId]: !prev[tripId] }));
    };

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

            {/* Date Navigation */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, mb: 2.5, overflowX: 'auto', pb: 1, py: 1, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                        label='Filter by Date'
                        value={activeDate ? parseISO(activeDate) : null}
                        onChange={(date) => {
                            if (date) setSelectedDate(format(date, 'yyyy-MM-dd'));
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

            {/* Active Date Header */}
            {activeDate && (
                <Typography variant='subtitle1' fontWeight='bold' sx={{ color: 'text.primary', mb: 1.5 }}>
                    {format(parseISO(activeDate), 'MMMM d')} · {filteredVehicles.length} vehicles
                </Typography>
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
                    {filteredVehicles.map((vehicle, vIdx) => {
                        const tripId = `${vehicle.vehicleId || 0}-${(vehicle as any).poultryOrderCode || 'direct'}`;
                        const isExpanded = expandedVehicles[tripId];
                        return (
                            <VehicleRow
                                key={`${tripId}-${vIdx}`}
                                vehicle={vehicle}
                                isExpanded={isExpanded}
                                onToggle={() => toggleVehicle(tripId)}
                                onEditOrder={handleEditClick}
                                onCollectClick={handleCollectClick}
                                onExpenseClick={(v) => { setSelectedVehicleForExpense(v); setExpenseFormOpen(true); }}
                            />
                        );
                    })}
                </Box>
            )}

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

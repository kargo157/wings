import { useState, useMemo, useCallback, useRef, type FC } from 'react';
import {
    Box,
    Chip,
    IconButton,
    Tooltip,
    Typography,
    LinearProgress,
    Alert,
    Snackbar,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Button,
    Drawer,
    TableContainer,
    useTheme,
    TextField,
    InputAdornment,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CloseIcon from '@mui/icons-material/Close';
import StoreIcon from '@mui/icons-material/Store';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PendingIcon from '@mui/icons-material/Pending';
import CancelIcon from '@mui/icons-material/Cancel';
import EditIcon from '@mui/icons-material/Edit';
import SearchIcon from '@mui/icons-material/Search';
import VerifiedIcon from '@mui/icons-material/Verified';
import HandshakeIcon from '@mui/icons-material/Handshake';
import VisibilityIcon from '@mui/icons-material/Visibility';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import PrintIcon from '@mui/icons-material/Print';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { printCollectionReceipt, shareReceiptOnWhatsApp } from '../../utils/invoiceUtils';
import { useQueryClient } from '@tanstack/react-query';
import {
    usePostApiCollections,
    usePutApiCollectionsId,
    getGetApiCollectionsQueryKey,
} from '../../api/generated/collections/collections';
import type {
    CollectionOrderView,
    CollectionSummary,
    CollectionInput,
    CollectionUpdateInput,
    CollectionRecord,
} from '../../api/generated/models';
import CollectionForm from './CollectionForm';

interface CollectionListProps {
    collections: CollectionOrderView[];
    summary: CollectionSummary | undefined;
}

// ─── Status Colour Mappings ────────────────────────────────────────────────────

const getRecordStatusMeta = (status: string, source: string, isDriver: boolean = false) => {
    const isVehicleCollection = source === 'Vehicle' || isDriver;

    switch (status) {
        case 'Collected':
            return {
                color: 'warning' as const,
                icon: <PendingIcon sx={{ fontSize: 13 }} />,
                label: isVehicleCollection ? 'To Verify (Driver)' : 'To Verify (Shop)',
            };
        case 'Verified':
            return { color: 'info' as const, icon: <VerifiedIcon sx={{ fontSize: 13 }} />, label: 'Verified & Secured' };
        case 'Pending':
            return { color: 'warning' as const, icon: <PendingIcon sx={{ fontSize: 13 }} />, label: 'In Queue' };
        case 'Cancelled':
            return { color: 'error' as const, icon: <CancelIcon sx={{ fontSize: 13 }} />, label: 'Cancelled' };
        default:
            return { color: 'default' as const, icon: <PendingIcon sx={{ fontSize: 13 }} />, label: status };
    }
};

// ─── Helpers ───────────────────────────────────────────────────────────────────

const formatCurrency = (value: number | undefined | null) =>
    `₹${Number(value ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}`;

const formatDate = (val: string | undefined | null) =>
    val ? new Date(val).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const getApiErrorMessage = (error: unknown, fallback: string) => {
    if (
        typeof error === 'object' &&
        error !== null &&
        'response' in error &&
        typeof (error as { response?: unknown }).response === 'object' &&
        (error as { response?: unknown }).response !== null &&
        'data' in ((error as { response?: { data?: unknown } }).response || {}) &&
        typeof ((error as { response?: { data?: { message?: unknown } } }).response?.data?.message) === 'string'
    ) {
        return (error as { response?: { data?: { message?: string } } }).response?.data?.message || fallback;
    }
    return fallback;
};

// ─── Shop Group Type ───────────────────────────────────────────────────────────

interface ShopGroupRow {
    shopId: number;
    shopCode: string;
    shopName: string;
    totalAmount: number;
    totalCollected: number;
    pendingAmount: number;
    unverifiedAmount: number;
    paymentsCount: number;
    ordersCount: number;
    orders: any[];
    status: 'Paid' | 'Partial' | 'Unpaid';
    raw: CollectionOrderView;
}

type StatusFilter = 'All' | 'Unpaid' | 'Partial' | 'Paid';

// Shared column template so the header row and every data row stay aligned like a ledger.
const ROW_GRID = 'minmax(190px, 2.2fr) minmax(150px, 1.1fr) 108px 108px 108px 150px';

const STATUS_HEX: Record<ShopGroupRow['status'], string> = {
    Paid: '#22C55E',
    Partial: '#F59E0B',
    Unpaid: '#EF4444',
};

// ─── Collection History Row ────────────────────────────────────────────────────

interface RecordRowProps {
    record: CollectionRecord;
    group: ShopGroupRow;
    onEdit: (r: CollectionRecord) => void;
    onVerify: (r: CollectionRecord) => void;
    onUnverify: (r: CollectionRecord) => void;
}

const RecordRow: FC<RecordRowProps> = ({ record, group, onEdit, onVerify, onUnverify }) => {
    const isCancelled = record.status === 'Cancelled';
    const isVerified = record.status === 'Verified';
    const isDriverAgent = (record.collectedBy as any)?.role?.toLowerCase() === 'driver';
    const isVehicleContext = record.source === 'Vehicle' || isDriverAgent || !!record.vehicleId;

    const meta = getRecordStatusMeta(record.status || 'Collected', record.source || 'Shop', isVehicleContext);

    return (
        <TableRow
            sx={{
                opacity: isCancelled ? 0.45 : 1,
                cursor: 'default', // No longer clickable row
                '&:hover': { bgcolor: isCancelled ? undefined : 'rgba(255,255,255,0.015)' },
                transition: 'background 0.15s',
            }}
        >
            {/* Date */}
            <TableCell sx={{ color: 'text.secondary', fontSize: '0.78rem', borderColor: 'rgba(255,255,255,0.05)', py: 0.75 }}>
                {formatDate(record.collectedAt)}
            </TableCell>

            {/* Source + Vehicle Number */}
            <TableCell sx={{ borderColor: 'rgba(255,255,255,0.05)', py: 1 }}>
                {(() => {
                    const vehicleReg = record.vehicle?.registrationNumber ||
                        group.orders?.find(o => o.orderId === record.orderId)?.vehicle?.registrationNumber ||
                        group.orders?.find(o => o.orderId === record.orderId)?.assignedVehicleNo;

                    return (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                            <Chip
                                icon={isVehicleContext ? <LocalShippingIcon sx={{ fontSize: '0.7rem !important' }} /> : <StoreIcon sx={{ fontSize: '0.7rem !important' }} />}
                                label={isVehicleContext ? 'Driver' : 'Shop'}
                                size='small'
                                sx={{
                                    fontSize: '0.68rem',
                                    height: 22,
                                    bgcolor: isVehicleContext ? 'rgba(3, 169, 244, 0.08)' : 'rgba(255, 255, 255, 0.05)',
                                    color: isVehicleContext ? 'info.light' : 'text.secondary',
                                    borderColor: isVehicleContext ? 'rgba(3, 169, 244, 0.2)' : 'rgba(255, 255, 255, 0.12)',
                                    variant: 'outlined',
                                    '& .MuiChip-icon': { ml: '4px', color: 'inherit' },
                                }}
                            />
                            {isVehicleContext && vehicleReg && (
                                <Chip
                                    label={vehicleReg}
                                    size='small'
                                    sx={{
                                        fontSize: '0.65rem',
                                        height: 18,
                                        bgcolor: 'rgba(255, 255, 255, 0.05)',
                                        color: 'info.light',
                                        fontWeight: 700,
                                        borderRadius: 0.5,
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                    }}
                                />
                            )}
                        </Box>
                    );
                })()}
            </TableCell>

            {/* Agent / Receiver — name + role so the owner knows exactly who collected */}
            <TableCell sx={{ borderColor: 'rgba(255,255,255,0.05)', py: 1 }}>
                {(() => {
                    const driver = (record as any).driver;
                    const useDriver = (record.source as any) === 'Vehicle' && driver;
                    const agent: any = useDriver ? driver : record.collectedBy;
                    const name = `${agent?.firstName || ''} ${agent?.lastName || ''}`.trim() || 'Admin';
                    const role = useDriver ? 'driver' : (record.collectedBy as any)?.role;
                    const roleLabel = role ? role.charAt(0).toUpperCase() + role.slice(1).toLowerCase() : '';
                    return (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <AccountCircleIcon sx={{ fontSize: 13, color: 'primary.light', opacity: 0.8 }} />
                            <Box>
                                <Typography variant='caption' sx={{ color: 'text.primary', fontWeight: 600, display: 'block', lineHeight: 1.3 }}>
                                    {name}
                                </Typography>
                                {roleLabel && (
                                    <Typography variant='caption' sx={{ color: 'info.light', fontSize: '0.62rem', display: 'block', lineHeight: 1.2, opacity: 0.85 }}>
                                        {roleLabel}
                                    </Typography>
                                )}
                            </Box>
                        </Box>
                    );
                })()}
            </TableCell>

            {/* Mode */}
            <TableCell sx={{ fontSize: '0.78rem', borderColor: 'rgba(255,255,255,0.05)', py: 0.75 }}>
                <Chip label={record.paymentMode || '—'} size='small' sx={{ fontSize: '0.68rem', height: 20, bgcolor: 'rgba(255,255,255,0.06)' }} />
            </TableCell>

            {/* Bill No. */}
            <TableCell
                sx={{ color: 'text.secondary', fontSize: '0.75rem', borderColor: 'rgba(255,255,255,0.05)', py: 0.75, maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
                {record.billNumber || <Typography variant='caption' color='text.disabled'>—</Typography>}
            </TableCell>

            {/* Amount */}
            <TableCell
                align='right'
                sx={{ fontWeight: 700, fontSize: '0.82rem', color: isCancelled ? 'text.disabled' : 'success.main', borderColor: 'rgba(255,255,255,0.05)', py: 0.75 }}
            >
                {formatCurrency(record.amountCollected)}
            </TableCell>

            {/* Status */}
            <TableCell sx={{ borderColor: 'rgba(255,255,255,0.05)', py: 0.75 }}>
                <Tooltip title={isVerified ? 'Payment confirmed and secured' : 'Payment tracked, pending verification by office'}>
                    <Chip
                        icon={meta.icon as any}
                        label={meta.label}
                        size='small'
                        color={meta.color as any}
                        sx={{ fontSize: '0.65rem', height: 20, fontWeight: 700, '& .MuiChip-icon': { ml: '4px' } }}
                    />
                </Tooltip>
            </TableCell>

            {/* Actions */}
            <TableCell sx={{ borderColor: 'rgba(255,255,255,0.05)', py: 0.75 }} align='center'>
                <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                    {record.status === 'Collected' && (
                        <Tooltip title='Verify Receipt (Amount received from driver)'>
                            <IconButton
                                size='small'
                                sx={{ color: 'success.main', '&:hover': { bgcolor: 'rgba(76,175,80,0.1)' } }}
                                onClick={e => { e.stopPropagation(); onVerify(record); }}
                            >
                                <HandshakeIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                        </Tooltip>
                    )}
                    {isVerified && (
                        <Tooltip title='View Receipt'>
                            <IconButton size='small' sx={{ color: 'text.disabled', '&:hover': { color: 'info.main' } }} onClick={e => { e.stopPropagation(); onEdit(record); }}>
                                <VisibilityIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                        </Tooltip>
                    )}
                    {isVerified && (
                        <Tooltip title='Unverify & Edit (fix a mistake on this payment)'>
                            <IconButton size='small' sx={{ color: 'text.disabled', '&:hover': { color: 'warning.main' } }} onClick={e => { e.stopPropagation(); onUnverify(record); }}>
                                <LockOpenIcon sx={{ fontSize: 15 }} />
                            </IconButton>
                        </Tooltip>
                    )}
                    {!isCancelled && !isVerified && (
                        <Tooltip title='Edit this record'>
                            <IconButton size='small' sx={{ color: 'text.disabled', '&:hover': { color: 'primary.main' } }} onClick={e => { e.stopPropagation(); onEdit(record); }}>
                                <EditIcon sx={{ fontSize: 15 }} />
                            </IconButton>
                        </Tooltip>
                    )}
                    {!isCancelled && (
                        <>
                            <Tooltip title='Print receipt'>
                                <IconButton
                                    size='small'
                                    sx={{ color: 'text.disabled', '&:hover': { color: 'primary.main' } }}
                                    onClick={e => { e.stopPropagation(); printCollectionReceipt(record, group.shopName); }}
                                >
                                    <PrintIcon sx={{ fontSize: 15 }} />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title='Share receipt on WhatsApp'>
                                <IconButton
                                    size='small'
                                    sx={{ color: 'text.disabled', '&:hover': { color: 'success.main' } }}
                                    onClick={e => { e.stopPropagation(); shareReceiptOnWhatsApp(record, group.shopName); }}
                                >
                                    <WhatsAppIcon sx={{ fontSize: 15 }} />
                                </IconButton>
                            </Tooltip>
                        </>
                    )}
                </Box>
            </TableCell>
        </TableRow>
    );
};

// ─── Amount cell (tabular figures keep the money columns optically aligned) ─────

const Money: FC<{ value: number; color?: string; strong?: boolean }> = ({ value, color = 'text.primary', strong }) => (
    <Typography
        sx={{
            fontWeight: strong ? 800 : 600,
            color,
            fontSize: '0.84rem',
            fontVariantNumeric: 'tabular-nums',
            textAlign: 'right',
            lineHeight: 1.3,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
        }}
    >
        {formatCurrency(value)}
    </Typography>
);

// ─── Ledger column header (desktop only, sticks to the top of the scroll area) ──

const LedgerHeader: FC = () => (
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
        {['Shop', 'Collection Progress', 'Total', 'Collected', 'Pending', ''].map((h, i) => (
            <Typography
                key={h || `hdr-${i}`}
                variant='caption'
                sx={{
                    color: 'text.secondary',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    fontSize: '0.62rem',
                    textAlign: i >= 2 && i <= 4 ? 'right' : 'left',
                }}
            >
                {h}
            </Typography>
        ))}
    </Box>
);

// ─── Shop Row (compact ledger line, expands to full payment history) ────────────

interface ShopRowProps {
    group: ShopGroupRow;
    onRecord: (shopRow: ShopGroupRow) => void;
    onOpenDetail: (shopRow: ShopGroupRow) => void;
}

const ShopRow: FC<ShopRowProps> = ({ group, onRecord, onOpenDetail }) => {
    const pct = group.totalAmount > 0
        ? Math.min(100, Math.round((group.totalCollected / group.totalAmount) * 100))
        : 0;
    const isComplete = pct >= 100;
    const statusColor = STATUS_HEX[group.status];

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
                        : 'linear-gradient(90deg, #6366F1 0%, #A855F7 100%)',
                },
            }}
        />
    );

    const collectButton = (
        <Button
            size='small'
            variant='contained'
            color='primary'
            startIcon={<AddIcon sx={{ fontSize: '1rem !important' }} />}
            disabled={group.orders.length === 0}
            onClick={e => { e.stopPropagation(); onRecord(group); }}
            sx={{
                textTransform: 'none',
                fontWeight: 700,
                borderRadius: '10px',
                px: 1.75,
                minWidth: 0,
                fontSize: '0.78rem',
                boxShadow: 'none',
                '&:hover': { boxShadow: '0 4px 12px rgba(99, 102, 241, 0.28)' },
            }}
        >
            Collect
        </Button>
    );

    const openButton = (
        <Tooltip title='View payment history'>
            <IconButton
                size='small'
                onClick={e => { e.stopPropagation(); onOpenDetail(group); }}
                sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main', bgcolor: 'rgba(99, 102, 241, 0.08)' } }}
            >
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
                onClick={() => onOpenDetail(group)}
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
                {/* Shop */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                    {statusDot}
                    <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: 'text.primary', lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {group.shopName}
                        </Typography>
                        <Typography sx={{ fontSize: '0.66rem', color: 'text.secondary', fontWeight: 500 }}>
                            {group.shopCode || '—'} · {group.paymentsCount} payments
                        </Typography>
                    </Box>
                </Box>

                {/* Progress */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {progressBar}
                    <Typography sx={{ fontSize: '0.72rem', fontWeight: 800, color: statusColor, minWidth: 34, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                        {pct}%
                    </Typography>
                </Box>

                {/* Amounts */}
                <Money value={group.totalAmount} />
                <Money value={group.totalCollected} color='success.main' />
                <Money value={group.pendingAmount} color={group.pendingAmount > 0 ? 'error.main' : 'success.main'} strong />

                {/* Actions */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5 }}>
                    {collectButton}
                    {openButton}
                </Box>
            </Box>

            {/* ── Mobile: compact stacked card ── */}
            <Box
                onClick={() => onOpenDetail(group)}
                sx={{ display: { xs: 'block', md: 'none' }, px: 2, py: 1.5, cursor: 'pointer' }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.25 }}>
                    {statusDot}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: 'text.primary', lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {group.shopName}
                        </Typography>
                        <Typography sx={{ fontSize: '0.66rem', color: 'text.secondary', fontWeight: 500 }}>
                            {group.shopCode || '—'} · {group.paymentsCount} payments
                        </Typography>
                    </Box>
                    {collectButton}
                    {openButton}
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 1, mb: 1.25 }}>
                    {([
                        { label: 'Total', value: group.totalAmount, color: 'text.primary' },
                        { label: 'Collected', value: group.totalCollected, color: 'success.main' },
                        { label: 'Pending', value: group.pendingAmount, color: group.pendingAmount > 0 ? 'error.main' : 'success.main' },
                    ] as { label: string; value: number; color: string }[]).map(cell => (
                        <Box key={cell.label}>
                            <Typography sx={{ fontSize: '0.58rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
                                {cell.label}
                            </Typography>
                            <Money value={cell.value} color={cell.color} strong={cell.label === 'Pending'} />
                        </Box>
                    ))}
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {progressBar}
                    <Typography sx={{ fontSize: '0.72rem', fontWeight: 800, color: statusColor, minWidth: 34, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                        {pct}%
                    </Typography>
                </Box>
            </Box>

        </Box>
    );
};

// ─── Shop Detail Drawer (full payment history — slides in from the right) ────────

interface ShopDetailDrawerProps {
    group: ShopGroupRow | null;
    open: boolean;
    onClose: () => void;
    onRecord: (shopRow: ShopGroupRow) => void;
    onEditRecord: (shopRow: ShopGroupRow, r: CollectionRecord) => void;
    onVerifyRecord: (r: CollectionRecord) => void;
    onUnverifyRecord: (shopRow: ShopGroupRow, r: CollectionRecord) => void;
}

const ShopDetailDrawer: FC<ShopDetailDrawerProps> = ({ group, open, onClose, onRecord, onEditRecord, onVerifyRecord, onUnverifyRecord }) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    if (!group) { return null; }

    const pct = group.totalAmount > 0
        ? Math.min(100, Math.round((group.totalCollected / group.totalAmount) * 100))
        : 0;
    const isComplete = pct >= 100;
    const statusColor = STATUS_HEX[group.status];
    const allRecords = group.raw.collections || [];
    const cancelledCount = allRecords.length - group.paymentsCount;
    const sortedRecords = [...allRecords].sort((a, b) => {
        const dateA = new Date(a.collectedAt || 0).getTime();
        const dateB = new Date(b.collectedAt || 0).getTime();
        if (dateA !== dateB) { return dateB - dateA; }
        return Number(b.id || 0) - Number(a.id || 0); // Stable fallback
    });

    const stats: { label: string; value: string; color: string }[] = [
        { label: 'Total Billed', value: formatCurrency(group.totalAmount), color: theme.palette.text.primary },
        { label: 'Collected', value: formatCurrency(group.totalCollected), color: theme.palette.success.main },
        { label: 'Pending', value: formatCurrency(group.pendingAmount), color: group.pendingAmount > 0 ? theme.palette.error.main : theme.palette.success.main },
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
            {/* ── Sticky header: identity + money summary + action ── */}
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
                                {group.shopName}
                            </Typography>
                            <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', fontWeight: 600 }}>
                                {group.shopCode || '—'} · {group.paymentsCount} payments{cancelledCount > 0 ? ` · ${cancelledCount} cancelled` : ''} · {group.ordersCount} orders
                            </Typography>
                        </Box>
                    </Box>
                    <Tooltip title='Close'>
                        <IconButton onClick={onClose} sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary', bgcolor: 'rgba(148, 163, 184, 0.12)' } }}>
                            <CloseIcon />
                        </IconButton>
                    </Tooltip>
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, 1fr) 1.5fr' }, gap: 1.25 }}>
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
                    <Box sx={{ px: 1.75, py: 1.25, borderRadius: '12px', bgcolor: isDark ? 'rgba(30, 41, 59, 0.5)' : 'rgba(255, 255, 255, 0.65)', border: '1px solid rgba(148, 163, 184, 0.16)', display: 'flex', flexDirection: 'column', justifyContent: 'center', gridColumn: { xs: '1 / -1', sm: 'auto' } }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 0.5 }}>
                            <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
                                Collected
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
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                    <Button
                        variant='contained'
                        startIcon={<AddIcon sx={{ fontSize: '1rem !important' }} />}
                        disabled={group.orders.length === 0}
                        onClick={() => onRecord(group)}
                        sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '10px', px: 2.5, boxShadow: 'none', '&:hover': { boxShadow: '0 4px 12px rgba(99, 102, 241, 0.28)' } }}
                    >
                        Record Payment
                    </Button>
                </Box>
            </Box>

            {/* ── Scrollable payment history ── */}
            <Box sx={{ flex: 1, overflowY: 'auto', px: { xs: 1, md: 2 }, py: 2 }}>
                {sortedRecords.length > 0 ? (
                    <TableContainer sx={{ overflowX: 'auto' }}>
                        <Table size='small' sx={{ minWidth: 720 }}>
                            <TableHead>
                                <TableRow sx={{ bgcolor: 'rgba(148, 163, 184, 0.06)' }}>
                                    {['Date', 'Source', 'Collected By', 'Mode', 'Bill No.', 'Amount', 'Status', ''].map((h, i) => (
                                        <TableCell
                                            key={h || `pay-act-${i}`}
                                            align={h === 'Amount' ? 'right' : h === '' ? 'center' : 'left'}
                                            sx={{ color: 'text.secondary', fontSize: '0.68rem', fontWeight: 700, py: 1, borderColor: 'rgba(148, 163, 184, 0.14)', textTransform: 'uppercase', letterSpacing: 0.5 }}
                                        >
                                            {h}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {sortedRecords.map(r => (
                                    <RecordRow
                                        key={String(r.id)}
                                        record={r as any}
                                        group={group}
                                        onEdit={(rec) => onEditRecord(group, rec)}
                                        onVerify={onVerifyRecord}
                                        onUnverify={(rec) => onUnverifyRecord(group, rec)}
                                    />
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                ) : (
                    <Box sx={{ py: 8, textAlign: 'center' }}>
                        <Typography variant='body1' color='text.secondary' fontWeight={600}>
                            No payments recorded yet
                        </Typography>
                        <Typography variant='body2' color='text.disabled' sx={{ mt: 0.5 }}>
                            Use “Record Payment” to log the first collection for this shop.
                        </Typography>
                    </Box>
                )}
            </Box>
        </Drawer>
    );
};

// ─── Main Component ─────────────────────────────────────────────────────────

const CollectionList: FC<CollectionListProps> = ({ collections, summary }) => {
    const queryClient = useQueryClient();
    const theme = useTheme();
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
    const [formOpen, setFormOpen] = useState(false);
    const [selectedShop, setSelectedShop] = useState<CollectionOrderView | null>(null);
    const [selectedRecord, setSelectedRecord] = useState<CollectionRecord | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [detailShopId, setDetailShopId] = useState<number | null>(null);
    // An in-app dialog, not window.confirm() — a native confirm can be
    // silently auto-suppressed by the browser after a page has triggered a
    // few of them ("prevent this page from creating additional dialogs"),
    // which would make this action appear to do nothing at all with no
    // visible cause.
    const [unverifyTarget, setUnverifyTarget] = useState<{ shopRow: ShopGroupRow; record: CollectionRecord } | null>(null);

    const createMutation = usePostApiCollections({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiCollectionsQueryKey() });
                setFormOpen(false);
                setSelectedShop(null);
                setSelectedRecord(null);
                setSuccessMsg('Payment recorded successfully!');
            },
            onError: (error: unknown) => {
                setErrorMsg(getApiErrorMessage(error, 'Failed to record collection.'));
            },
        },
    });

    const updateMutation = usePutApiCollectionsId({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiCollectionsQueryKey() });
                setFormOpen(false);
                setSelectedShop(null);
                setSelectedRecord(null);
                setSuccessMsg('Payment updated successfully!');
            },
            onError: (error: unknown) => {
                setErrorMsg(getApiErrorMessage(error, 'Failed to update collection.'));
            },
        },
    });

    const handleRecordClick = useCallback((shopRow: ShopGroupRow) => {
        setSelectedShop(shopRow.raw);
        setSelectedRecord(null);
        setFormOpen(true);
    }, []);

    const handleEditRecord = useCallback((shopRow: ShopGroupRow, record: CollectionRecord) => {
        setSelectedShop(shopRow.raw);
        setSelectedRecord(record);
        setFormOpen(true);
    }, []);

    const handleVerifyRecord = useCallback((record: CollectionRecord) => {
        updateMutation.mutate({ id: String(record.id), data: { status: 'Verified' } as any });
    }, [updateMutation]);

    // Unverify and reopen the edit dialog in one step — a separate second click
    // to find and press "Edit" is exactly the friction that made this hard to
    // discover the first time round.
    const handleUnverifyRecord = useCallback((shopRow: ShopGroupRow, record: CollectionRecord) => {
        setUnverifyTarget({ shopRow, record });
    }, []);

    const confirmUnverify = useCallback(() => {
        if (!unverifyTarget) { return; }
        const { shopRow, record } = unverifyTarget;
        setUnverifyTarget(null);
        updateMutation.mutate(
            { id: String(record.id), data: { status: 'Collected' } as any },
            {
                onSuccess: () => {
                    setSelectedShop(shopRow.raw);
                    setSelectedRecord({ ...record, status: 'Collected' } as CollectionRecord);
                    setFormOpen(true);
                    setSuccessMsg('Payment unverified — you can edit it now.');
                },
            },
        );
    }, [unverifyTarget, updateMutation]);

    const handleFormSubmit = useCallback((data: CollectionInput) => {
        if (selectedRecord) {
            const updatePayload: CollectionUpdateInput = {
                amountCollected: data.amountCollected,
                paymentMode: data.paymentMode as CollectionUpdateInput['paymentMode'],
                source: data.source as CollectionUpdateInput['source'],
                collectedById: data.collectedById ?? null,
                vehicleId: data.vehicleId ?? null,
                collectedAt: data.collectedAt,
                notes: data.notes ?? null,
                billNumber: data.billNumber ?? null,
            };
            updateMutation.mutate({ id: String(selectedRecord.id), data: updatePayload });
        } else {
            createMutation.mutate({ data });
        }
    }, [createMutation, updateMutation, selectedRecord]);

    // Group by shop
    const filteredCollections = useMemo(() => {
        if (!searchQuery) { return collections; }
        const q = searchQuery.toLowerCase();
        return collections.filter(c =>
            c.shopName?.toLowerCase().includes(q) ||
            c.shopCode?.toLowerCase().includes(q),
        );
    }, [collections, searchQuery]);

    const shopGroups = useMemo<ShopGroupRow[]>(() => filteredCollections.map(c => {
            const unverifiedAmnt = (c.collections || [])
                .filter((r: any) => r.status === 'Collected' && r.source === 'Vehicle')
                .reduce((sum: number, r: any) => sum + Number(r.amountCollected || 0), 0);

            return {
                shopId: c.shopId || 0,
                shopCode: c.shopCode || '',
                shopName: c.shopName || 'Unknown Shop',
                totalAmount: Number(c.totalAmount || 0),
                totalCollected: Number(c.totalCollected || 0),
                pendingAmount: Number(c.pendingAmount || 0),
                unverifiedAmount: unverifiedAmnt,
                paymentsCount: c.collectionsCount || 0,
                ordersCount: (c.orders || []).length,
                orders: c.orders as any || [],
                status: c.collectionStatus as any || 'Paid',
                raw: c,
            };
        }).sort((a, b) => {
            const p = { Unpaid: 0, Partial: 1, Paid: 2 } as any;
            return p[a.status] - p[b.status];
        }), [filteredCollections]);

    // The open drawer is keyed by shopId so its contents stay in sync with refetched data.
    const detailGroup = useMemo(
        () => (detailShopId === null ? null : shopGroups.find(g => g.shopId === detailShopId) ?? null),
        [shopGroups, detailShopId],
    );
    // Retain the last group so the drawer keeps its contents during the slide-out animation.
    const lastDetailGroupRef = useRef<ShopGroupRow | null>(null);
    if (detailGroup) { lastDetailGroupRef.current = detailGroup; }

    const statusCounts = useMemo(() => ({
        Unpaid: shopGroups.filter(g => g.status === 'Unpaid').length,
        Partial: shopGroups.filter(g => g.status === 'Partial').length,
        Paid: shopGroups.filter(g => g.status === 'Paid').length,
    }), [shopGroups]);

    const displayedGroups = useMemo(
        () => (statusFilter === 'All' ? shopGroups : shopGroups.filter(g => g.status === statusFilter)),
        [shopGroups, statusFilter],
    );

    const collectionRate = summary?.totalAmount && summary.totalAmount > 0
        ? Math.min(100, Math.round((Number(summary.totalCollected ?? 0) / Number(summary.totalAmount)) * 100))
        : 0;

    const totalUnverified = useMemo(
        () => shopGroups.reduce((acc, group) => acc + group.unverifiedAmount, 0),
        [shopGroups],
    );

    const isSubmitting = createMutation.isPending || updateMutation.isPending;

    const statusFilters: { key: StatusFilter; count: number; color: string }[] = [
        { key: 'All', count: shopGroups.length, color: '#6366F1' },
        { key: 'Unpaid', count: statusCounts.Unpaid, color: STATUS_HEX.Unpaid },
        { key: 'Partial', count: statusCounts.Partial, color: STATUS_HEX.Partial },
        { key: 'Paid', count: statusCounts.Paid, color: STATUS_HEX.Paid },
    ];

    return (
        <Box sx={{ width: '100%' }}>
            {/* Header Row */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 2, sm: 2 }, mb: 1 }}>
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
                        <Box component='span' sx={{ fontSize: '1.2em' }}>💸</Box> Collections
                    </Typography>
                </Box>
                <TextField
                    size='small'
                    placeholder='Search shops or codes...'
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
                    Grouped by shop · Integrated tracking across orders & collections
                </Typography>
            </Box>

            {/* ── Summary Cards ── */}
            {summary && (
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr 1fr', sm: '1fr 1fr 1fr 1fr 1fr' },
                        gap: 1.5,
                        mb: 2.5,
                    }}
                >
                    {[
                        { label: 'Total Billed', value: formatCurrency(summary.totalAmount), color: 'text.primary', bg: theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.4)' : 'rgba(255, 255, 255, 0.4)' },
                        { label: 'Collected', value: formatCurrency(summary.totalCollected), color: 'success.main', bg: theme.palette.mode === 'dark' ? 'rgba(34, 197, 94, 0.08)' : 'rgba(34, 197, 94, 0.05)' },
                        { label: 'Missing / Due', value: formatCurrency(summary.totalPending), color: 'error.main', bg: theme.palette.mode === 'dark' ? 'rgba(239, 68, 68, 0.08)' : 'rgba(239, 68, 68, 0.05)' },
                        { label: 'To Verify', value: formatCurrency(totalUnverified), color: 'warning.main', bg: totalUnverified > 0 ? 'rgba(245, 158, 11, 0.1)' : (theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.4)' : 'rgba(255, 255, 255, 0.4)') },
                        { label: 'Rate', value: `${collectionRate}%`, color: 'primary.main', bg: theme.palette.mode === 'dark' ? 'rgba(99, 102, 241, 0.08)' : 'rgba(79, 70, 229, 0.05)' },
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

            {/* ── Status Filter + Count ── */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5, flexWrap: 'wrap' }}>
                {statusFilters.map(f => {
                    const active = statusFilter === f.key;
                    return (
                        <Chip
                            key={f.key}
                            label={`${f.key} · ${f.count}`}
                            onClick={() => setStatusFilter(f.key)}
                            size='small'
                            sx={{
                                fontWeight: 700,
                                fontSize: '0.72rem',
                                height: 28,
                                borderRadius: '9px',
                                cursor: 'pointer',
                                color: active ? '#fff' : 'text.secondary',
                                bgcolor: active ? f.color : 'rgba(148, 163, 184, 0.1)',
                                border: '1px solid',
                                borderColor: active ? f.color : 'rgba(148, 163, 184, 0.2)',
                                transition: 'all 0.15s',
                                '&:hover': { bgcolor: active ? f.color : 'rgba(148, 163, 184, 0.18)' },
                            }}
                        />
                    );
                })}
                <Box sx={{ flex: 1 }} />
                <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    {displayedGroups.length} of {shopGroups.length} shops
                </Typography>
            </Box>

            {/* ── Shop Ledger ── */}
            {filteredCollections.length === 0 ? (
                <Alert severity='info' sx={{ bgcolor: 'action.hover', color: 'text.primary', border: '1px solid', borderColor: 'divider' }}>
                    No collections matching criteria.
                </Alert>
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
                    <LedgerHeader />
                    {displayedGroups.length === 0 ? (
                        <Box sx={{ p: 4, textAlign: 'center' }}>
                            <Typography variant='body2' color='text.secondary'>
                                No shops in “{statusFilter}”. Try another filter.
                            </Typography>
                        </Box>
                    ) : (
                        displayedGroups.map(group => (
                            <ShopRow
                                key={group.shopId}
                                group={group}
                                onRecord={handleRecordClick}
                                onOpenDetail={g => setDetailShopId(g.shopId)}
                            />
                        ))
                    )}
                </Box>
            )}

            {/* ── Shop Detail Drawer (slides in from the right) ── */}
            <ShopDetailDrawer
                group={detailGroup ?? lastDetailGroupRef.current}
                open={detailShopId !== null}
                onClose={() => setDetailShopId(null)}
                onRecord={handleRecordClick}
                onEditRecord={handleEditRecord}
                onVerifyRecord={handleVerifyRecord}
                onUnverifyRecord={handleUnverifyRecord}
            />

            {/* ── Collection Form Dialog ── */}
            {formOpen && (
                <CollectionForm
                    open={formOpen}
                    shop={selectedShop}
                    record={selectedRecord}
                    onClose={() => { setFormOpen(false); setSelectedShop(null); setSelectedRecord(null); }}
                    onSubmit={handleFormSubmit}
                    isSubmitting={isSubmitting}
                />
            )}

            {/* ── Unverify Confirmation ── */}
            <Dialog open={Boolean(unverifyTarget)} onClose={() => setUnverifyTarget(null)} maxWidth='xs' fullWidth>
                <DialogTitle sx={{ fontWeight: 600 }}>Unverify this payment?</DialogTitle>
                <DialogContent>
                    <Typography variant='body2' color='text.secondary'>
                        It will need to be re-verified afterward. The edit dialog opens right after, so you can fix it immediately.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={() => setUnverifyTarget(null)} sx={{ textTransform: 'none' }}>
                        Cancel
                    </Button>
                    <Button onClick={confirmUnverify} variant='contained' color='warning' sx={{ textTransform: 'none', fontWeight: 700 }}>
                        Unverify & Edit
                    </Button>
                </DialogActions>
            </Dialog>

            {/* ── Toast Notifications ── */}
            <Snackbar
                open={Boolean(successMsg)}
                autoHideDuration={3500}
                onClose={() => setSuccessMsg(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity='success' onClose={() => setSuccessMsg(null)} sx={{ width: '100%' }}>
                    {successMsg}
                </Alert>
            </Snackbar>
            <Snackbar
                open={Boolean(errorMsg)}
                autoHideDuration={5000}
                onClose={() => setErrorMsg(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity='error' onClose={() => setErrorMsg(null)} sx={{ width: '100%' }}>
                    {errorMsg}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default CollectionList;

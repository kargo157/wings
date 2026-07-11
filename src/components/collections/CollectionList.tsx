import { useState, useMemo, useCallback, type FC } from 'react';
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
    Avatar,
    Button,
    Collapse,
    Divider,
    TableContainer,
    useMediaQuery,
    useTheme,
    TextField,
    InputAdornment,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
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
import PrintIcon from '@mui/icons-material/Print';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { printCollectionReceipt, downloadCollectionReceiptPdf } from '../../utils/invoiceUtils';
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

// ─── Collection History Row ────────────────────────────────────────────────────

interface RecordRowProps {
    record: CollectionRecord;
    group: ShopGroupRow;
    onEdit: (r: CollectionRecord) => void;
    onVerify: (r: CollectionRecord) => void;
}

const RecordRow: FC<RecordRowProps> = ({ record, group, onEdit, onVerify }) => {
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
                            <Tooltip title='Download receipt as PDF to share on WhatsApp'>
                                <IconButton
                                    size='small'
                                    sx={{ color: 'text.disabled', '&:hover': { color: 'success.main' } }}
                                    onClick={e => { e.stopPropagation(); downloadCollectionReceiptPdf(record, group.shopName); }}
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

// ─── Shop Card ─────────────────────────────────────────────────────────────────

interface ShopCardProps {
    group: ShopGroupRow;
    onRecord: (shopRow: ShopGroupRow) => void;
    onEditRecord: (shopRow: ShopGroupRow, r: CollectionRecord) => void;
    onVerifyRecord: (r: CollectionRecord) => void;
}

const ShopCard: FC<ShopCardProps> = ({ group, onRecord, onEditRecord, onVerifyRecord }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [ordersOpen, setOrdersOpen] = useState(false);

    const pct = group.totalAmount > 0
        ? Math.min(100, Math.round((group.totalCollected / group.totalAmount) * 100))
        : 0;
    const isComplete = pct >= 100;
    const hasPending = group.pendingAmount > 0;

    const statusColor = group.status === 'Paid'
        ? 'success.main'
        : group.status === 'Partial'
            ? 'warning.main'
            : 'error.main';

    return (
        <Box
            sx={{
                borderRadius: '20px',
                overflow: 'hidden',
                border: '1px solid',
                borderColor: isComplete 
                    ? 'rgba(34, 197, 94, 0.2)' 
                    : hasPending 
                        ? 'rgba(239, 68, 68, 0.2)' 
                        : 'rgba(255, 255, 255, 0.05)',
                bgcolor: theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.4)' : 'rgba(255, 255, 255, 0.4)',
                backdropFilter: 'blur(10px)',
                mb: 2.5,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                    borderColor: isComplete ? 'rgba(34, 197, 94, 0.4)' : 'rgba(255, 255, 255, 0.1)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 12px 20px -5px rgba(0, 0, 0, 0.15)',
                },
            }}
        >
            {/* ── Card Header ── */}
            <Box sx={{ display: 'flex', alignItems: { xs: 'flex-start', sm: 'center' }, gap: { xs: 1.5, sm: 2.5 }, px: { xs: 2, sm: 3 }, py: { xs: 1.5, sm: 2.5 }, flexWrap: 'wrap', flexDirection: { xs: 'column', sm: 'row' } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2.5 }, width: { xs: '100%', sm: 'auto' }, flex: { xs: 1, sm: 'none' } }}>
                    {/* Avatar */}
                    <Avatar
                        sx={{
                            width: 48, height: 48,
                            bgcolor: isComplete ? 'rgba(34, 197, 94, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                            color: isComplete ? 'success.main' : 'primary.main',
                            border: '1px solid',
                            borderColor: isComplete ? 'rgba(34, 197, 94, 0.3)' : 'rgba(255, 255, 255, 0.1)',
                            boxShadow: isComplete ? '0 0 15px rgba(34, 197, 94, 0.1)' : 'none',
                            flexShrink: 0,
                        }}
                    >
                        <StoreIcon fontSize='medium' />
                    </Avatar>

                    {/* Shop Info */}
                    <Box sx={{ flex: 1, minWidth: 150 }}>
                        <Typography variant='subtitle1' sx={{ fontWeight: 800, color: 'text.primary', lineHeight: 1.2, letterSpacing: '-0.01em', fontSize: { xs: '0.95rem', sm: '1rem' } }}>
                            {group.shopName}
                        </Typography>
                        <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 500, fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>
                            {group.shopCode || '—'} · {group.paymentsCount} payments tracked
                        </Typography>
                    </Box>
                </Box>

                {/* Amount Summary */}
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, auto)' }, gap: { xs: 1.5, sm: 4 }, alignItems: 'center', ml: { xs: 0, sm: 'auto' }, width: { xs: '100%', sm: 'auto' } }}>
                    <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                        <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.05em' }}>Total Bill</Typography>
                        <Typography variant='body1' sx={{ fontWeight: 800, color: 'text.primary', fontSize: '1rem' }}>{formatCurrency(group.totalAmount)}</Typography>
                    </Box>
                    <Box sx={{ textAlign: { xs: 'right', sm: 'right' } }}>
                        <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.05em' }}>Collected</Typography>
                        <Typography variant='body1' sx={{ fontWeight: 800, color: 'success.main', fontSize: '1rem' }}>{formatCurrency(group.totalCollected)}</Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right', minWidth: { xs: 'auto', sm: 90 } }}>
                        <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.05em' }}>Pending</Typography>
                        <Typography variant='body1' sx={{ fontWeight: 900, color: hasPending ? 'error.main' : 'success.main', fontSize: '1rem' }}>
                            {formatCurrency(group.pendingAmount)}
                        </Typography>
                    </Box>
                </Box>

                {/* Actions */}
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexShrink: 0, ml: { xs: 0, sm: 2 }, width: { xs: '100%', sm: 'auto' } }}>
                    <Button
                        size={ isMobile ? 'small' : 'medium'}
                        variant='contained'
                        color='primary'
                        startIcon={<AddIcon />}
                        disabled={group.orders.length === 0}
                        onClick={() => onRecord(group as any)}
                        sx={{
                            textTransform: 'none',
                            fontWeight: 700,
                            borderRadius: '12px',
                            px: { xs: 1.5, sm: 2.5 },
                            width: { xs: '100%', sm: 'auto' },
                            boxShadow: '0 4px 12px rgba(99, 102, 241, 0.2)',
                            '&:hover': {
                                boxShadow: '0 6px 16px rgba(99, 102, 241, 0.3)',
                            },
                         }}
                    >
                        Collect
                    </Button>
                    <IconButton
                        size='medium'
                        onClick={() => setOrdersOpen(p => !p)}
                        sx={{ 
                            color: 'text.secondary', 
                            bgcolor: 'rgba(255, 255, 255, 0.05)', 
                            borderRadius: '12px',
                            border: '1px solid rgba(255, 255, 255, 0.05)',
                            transition: 'all 0.2s',
                            '&:hover': {
                                bgcolor: 'rgba(255, 255, 255, 0.1)',
                                color: 'primary.main',
                            },
                        }}
                    >
                        {ordersOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                    </IconButton>
                </Box>
            </Box>

            {/* ── Progress Bar ── */}
            <Box sx={{ px: 3, pb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <LinearProgress
                        variant='determinate'
                        value={pct}
                        sx={{
                            flex: 1, 
                            height: 8, 
                            borderRadius: 4,
                            bgcolor: 'rgba(255, 255, 255, 0.05)',
                            '& .MuiLinearProgress-bar': { 
                                borderRadius: 4,
                                background: isComplete 
                                    ? 'linear-gradient(90deg, #22C55E 0%, #4ADE80 100%)' 
                                    : 'linear-gradient(90deg, #6366F1 0%, #A855F7 100%)',
                            },
                        }}
                    />
                    <Typography variant='caption' sx={{ color: statusColor, fontWeight: 800, minWidth: 40, textAlign: 'right', fontSize: '0.85rem' }}>
                        {pct}%
                    </Typography>
                </Box>
            </Box>

            {/* ── Details (expandable) ── */}
            <Collapse in={ordersOpen}>
                <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />
                <Box sx={{ px: 0, pb: 2 }}>

                    {/* Payments/Collections Section */}
                    {(group.raw.collections?.length ?? 0) > 0 && (
                        <>
                            <Box sx={{ px: 2.5, py: 1.5, mt: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant='caption' color='primary' fontWeight={700} sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                    Payments History ({group.paymentsCount} active
                                    {(group.raw.collections?.length ?? 0) > group.paymentsCount
                                        ? ` · ${(group.raw.collections?.length ?? 0) - group.paymentsCount} cancelled`
                                        : ''})
                                </Typography>
                            </Box>
                            <TableContainer sx={{ overflowX: isMobile ? 'auto' : 'visible' }}>
                                <Table size='small' sx={{ minWidth: isMobile ? 640 : 'auto' }}>
                                    <TableHead>
                                        <TableRow sx={{ bgcolor: 'rgba(255,255,255,0.025)' }}>
                                            {['Date', 'Source', 'Collected By', 'Mode', 'Bill No.', 'Amount', 'Status', ''].map((h, i) => (
                                                <TableCell
                                                    key={h || `pay-act-${i}`}
                                                    align={h === 'Amount' ? 'right' : h === '' ? 'center' : 'left'}
                                                    sx={{ color: 'text.secondary', fontSize: '0.68rem', fontWeight: 700, py: 1, borderColor: 'rgba(255,255,255,0.06)', textTransform: 'uppercase', letterSpacing: 0.5 }}
                                                >
                                                    {h}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {[...(group.raw.collections || [])]
                                            .sort((a, b) => {
                                                const dateA = new Date(a.collectedAt || 0).getTime();
                                                const dateB = new Date(b.collectedAt || 0).getTime();
                                                if (dateA !== dateB) { return dateB - dateA; }
                                                return Number(b.id || 0) - Number(a.id || 0); // Stable fallback
                                            })
                                            .map(r => (
                                                <RecordRow
                                                    key={String(r.id)}
                                                    record={r as any}
                                                    group={group}
                                                    onEdit={(rec) => onEditRecord(group, rec)}
                                                    onVerify={onVerifyRecord}
                                                />
                                            ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </>
                    )}

                    {(group.raw.collections?.length ?? 0) === 0 && (
                        <Box sx={{ px: 2.5, py: 3, textAlign: 'center' }}>
                            <Typography variant='body2' color='text.secondary'>
                                No payments found for this shop.
                            </Typography>
                        </Box>
                    )}
                </Box>
            </Collapse>
        </Box >
    );
};

// ─── Main Component ─────────────────────────────────────────────────────────

const CollectionList: FC<CollectionListProps> = ({ collections, summary }) => {
    const queryClient = useQueryClient();
    const theme = useTheme();
    const [searchQuery, setSearchQuery] = useState('');
    const [formOpen, setFormOpen] = useState(false);
    const [selectedShop, setSelectedShop] = useState<CollectionOrderView | null>(null);
    const [selectedRecord, setSelectedRecord] = useState<CollectionRecord | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

    const collectionRate = summary?.totalAmount && summary.totalAmount > 0
        ? Math.min(100, Math.round((Number(summary.totalCollected ?? 0) / Number(summary.totalAmount)) * 100))
        : 0;

    const totalUnverified = useMemo(
        () => shopGroups.reduce((acc, group) => acc + group.unverifiedAmount, 0),
        [shopGroups],
    );

    const isSubmitting = createMutation.isPending || updateMutation.isPending;

    return (
        <Box sx={{ width: '100%' }}>
            {/* Header Row */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 2, sm: 2 }, mb: 3 }}>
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
            <Box sx={{ mb: 4 }}>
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
                        mb: 3,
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
                                py: 2,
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

            {/* ── Overall Progress Bar ── */}
            {summary?.totalAmount && summary.totalAmount > 0 && (
                <Box
                    sx={{
                        mb: 2, px: 2, py: 1,
                        bgcolor: 'background.paper',
                        border: '1px solid', borderColor: 'divider',
                        borderRadius: 2,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                    }}
                >
                    <Typography variant='body2' sx={{ color: 'text.secondary', whiteSpace: 'nowrap', fontWeight: 600 }}>
                        Overall Progress
                    </Typography>
                    <LinearProgress
                        variant='determinate'
                        value={collectionRate}
                        color={collectionRate === 100 ? 'success' : collectionRate > 50 ? 'primary' : 'warning'}
                        sx={{ flex: 1, height: 8, borderRadius: 4, bgcolor: 'rgba(255,255,255,0.06)', '& .MuiLinearProgress-bar': { borderRadius: 4 } }}
                    />
                    <Typography variant='body2' fontWeight={800} sx={{ color: 'text.primary', minWidth: 36 }}>
                        {collectionRate}%
                    </Typography>
                </Box>
            )}

            {/* ── Shop Cards ── */}
            {filteredCollections.length === 0 ? (
                <Alert severity='info' sx={{ bgcolor: 'action.hover', color: 'text.primary', border: '1px solid', borderColor: 'divider' }}>
                    No collections matching criteria.
                </Alert>
            ) : (
                shopGroups.map(group => (
                    <ShopCard
                        key={group.shopId}
                        group={group}
                        onRecord={handleRecordClick}
                        onEditRecord={handleEditRecord}
                        onVerifyRecord={handleVerifyRecord}
                    />
                ))
            )}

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

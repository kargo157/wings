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

const orderStatusColors = {
    Ordered: 'default',
    'Out For Delivery': 'info',
    Delivered: 'success',
    Cancelled: 'error',
} as const;

const recordStatusMeta: Record<string, { color: 'success' | 'warning' | 'default' | 'error' | 'info' | 'primary'; icon: React.ReactNode; label: string }> = {
    Collected: { color: 'success', icon: <LocalShippingIcon sx={{ fontSize: 13 }} />, label: 'Driver Received' },
    Verified: { color: 'info', icon: <VerifiedIcon sx={{ fontSize: 13 }} />, label: 'Secured/Verified' },
    Pending: { color: 'warning', icon: <PendingIcon sx={{ fontSize: 13 }} />, label: 'In Queue' },
    Cancelled: { color: 'error', icon: <CancelIcon sx={{ fontSize: 13 }} />, label: 'Cancelled' },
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
    paymentsCount: number;
    ordersCount: number;
    orders: any[];
    status: 'Paid' | 'Partial' | 'Unpaid';
    raw: CollectionOrderView;
}

// ─── Collection History Row ────────────────────────────────────────────────────

interface RecordRowProps {
    record: CollectionRecord;
    onEdit: (r: CollectionRecord) => void;
    onVerify: (r: CollectionRecord) => void;
}

const RecordRow: FC<RecordRowProps> = ({ record, onEdit, onVerify }) => {
    const isCancelled = record.status === 'Cancelled';
    const isVerified = record.status === 'Verified';
    const meta = recordStatusMeta[record.status || 'Collected'] ?? recordStatusMeta['Collected'];

    return (
        <TableRow
            sx={{
                opacity: isCancelled ? 0.45 : 1,
                cursor: (isCancelled || isVerified) ? 'default' : 'pointer',
                '&:hover': { bgcolor: (isCancelled || isVerified) ? undefined : 'rgba(255,255,255,0.03)' },
                transition: 'background 0.15s',
            }}
            onClick={() => !isCancelled && !isVerified && onEdit(record)}
        >
            {/* Date */}
            <TableCell sx={{ color: 'text.secondary', fontSize: '0.78rem', borderColor: 'rgba(255,255,255,0.05)', py: 0.75 }}>
                {formatDate(record.collectedAt)}
            </TableCell>

            {/* Source badge */}
            <TableCell sx={{ borderColor: 'rgba(255,255,255,0.05)', py: 0.75 }}>
                <Chip
                    icon={record.source === 'Vehicle' ? <LocalShippingIcon sx={{ fontSize: '0.75rem !important' }} /> : <StoreIcon sx={{ fontSize: '0.75rem !important' }} />}
                    label={record.source || '—'}
                    size='small'
                    variant='outlined'
                    color={record.source === 'Vehicle' ? 'info' : 'default'}
                    sx={{ fontSize: '0.68rem', height: 20, '& .MuiChip-icon': { ml: '4px' } }}
                />
            </TableCell>

            {/* Agent / Handover */}
            <TableCell sx={{ borderColor: 'rgba(255,255,255,0.05)', py: 0.75 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    {record.collectedBy && (
                        <Tooltip title={`Agent: ${(record.collectedBy as any).role ?? ''}`}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <AccountCircleIcon sx={{ fontSize: 13, color: 'primary.light', opacity: 0.8 }} />
                                <Typography variant='caption' sx={{ color: 'text.primary', fontWeight: 600 }}>
                                    {`${record.collectedBy.firstName || ''} ${record.collectedBy.lastName || ''}`.trim() || record.collectedBy.username}
                                </Typography>
                            </Box>
                        </Tooltip>
                    )}
                    {record.driver && (
                        <Tooltip title="Handed over by Driver">
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, pl: record.collectedBy ? 1 : 0 }}>
                                <LocalShippingIcon sx={{ fontSize: 12, color: 'info.main', opacity: 0.6 }} />
                                <Typography variant='caption' sx={{ color: 'text.secondary', fontSize: '0.65rem' }}>
                                    {(record as any).driver.firstName} {(record as any).driver.lastName}
                                </Typography>
                            </Box>
                        </Tooltip>
                    )}
                    {!record.collectedBy && !record.driver && (
                        <Typography variant='caption' color='text.disabled'>Unassigned</Typography>
                    )}
                </Box>
            </TableCell>

            {/* Vehicle */}
            <TableCell sx={{ color: 'text.secondary', fontSize: '0.78rem', borderColor: 'rgba(255,255,255,0.05)', py: 0.75 }}>
                {record.vehicle?.registrationNumber
                    ? <Chip label={record.vehicle.registrationNumber} size='small' variant='outlined' sx={{ fontSize: '0.65rem', height: 18, border: '1px solid rgba(255,255,255,0.2)' }} />
                    : <Typography variant='caption' color='text.disabled' sx={{ opacity: 0.6 }}>Direct</Typography>
                }
            </TableCell>

            {/* Mode */}
            <TableCell sx={{ fontSize: '0.78rem', borderColor: 'rgba(255,255,255,0.05)', py: 0.75 }}>
                <Chip label={record.paymentMode || '—'} size='small' sx={{ fontSize: '0.68rem', height: 20, bgcolor: 'rgba(255,255,255,0.06)' }} />
            </TableCell>

            {/* Reference */}
            <TableCell
                sx={{ color: 'text.secondary', fontSize: '0.75rem', borderColor: 'rgba(255,255,255,0.05)', py: 0.75, maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
                {record.referenceNumber || <Typography variant='caption' color='text.disabled'>—</Typography>}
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
                <Tooltip title={isVerified ? "Payment confirmed and secured" : "Payment tracked, pending verification by office"}>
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
                    {!isCancelled && !isVerified && (
                        <Tooltip title='Edit this record'>
                            <IconButton size='small' sx={{ color: 'text.disabled', '&:hover': { color: 'primary.main' } }} onClick={e => { e.stopPropagation(); onEdit(record); }}>
                                <EditIcon sx={{ fontSize: 15 }} />
                            </IconButton>
                        </Tooltip>
                    )}
                </Box>
            </TableCell>
        </TableRow>
    );
};

// ─── Order Row (Simplified) ─────────────────────────

interface OrderRowProps {
    order: any;
}

const OrderRow: FC<OrderRowProps> = ({ order }) => {
    return (
        <TableRow sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.025)' } }}>
            <TableCell sx={{ color: 'text.primary', fontWeight: 600, fontSize: '0.82rem', py: 1 }}>
                {order.orderCode}
            </TableCell>
            <TableCell sx={{ color: 'text.secondary', fontSize: '0.78rem', py: 1 }}>
                {order.vehicle?.registrationNumber
                    ? <Chip label={order.vehicle.registrationNumber} size='small' variant='outlined' sx={{ fontSize: '0.68rem', height: 20 }} />
                    : order.assignedVehicleNo
                        ? <Chip label={order.assignedVehicleNo} size='small' variant='outlined' sx={{ fontSize: '0.68rem', height: 20 }} />
                        : '—'
                }
            </TableCell>
            <TableCell sx={{ py: 1 }}>
                <Chip
                    label={order.status}
                    size='small'
                    color={orderStatusColors[order.status as keyof typeof orderStatusColors] || 'default'}
                    sx={{ fontSize: '0.68rem', height: 20 }}
                />
            </TableCell>
            <TableCell align='right' sx={{ color: 'text.primary', fontWeight: 700, py: 1 }}>
                {formatCurrency(order.amount)}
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
                borderRadius: 2.5,
                overflow: 'hidden',
                border: '1px solid',
                borderColor: isComplete ? 'rgba(76,175,80,0.3)' : hasPending ? 'rgba(239,83,80,0.2)' : 'rgba(255,255,255,0.08)',
                bgcolor: '#16191e',
                mb: 2,
                transition: 'border-color 0.2s',
            }}
        >
            {/* ── Card Header ── */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 2.5, py: 2, flexWrap: 'wrap' }}>
                {/* Avatar */}
                <Avatar
                    sx={{
                        width: 42, height: 42,
                        bgcolor: isComplete ? 'success.dark' : '#1e2a3a',
                        color: isComplete ? 'success.light' : 'primary.light',
                        border: '2px solid',
                        borderColor: isComplete ? 'success.main' : 'rgba(255,255,255,0.12)',
                        flexShrink: 0,
                    }}
                >
                    <StoreIcon fontSize='small' />
                </Avatar>

                {/* Shop Info */}
                <Box sx={{ flex: 1, minWidth: 120 }}>
                    <Typography variant='subtitle1' fontWeight={700} sx={{ color: 'text.primary', lineHeight: 1.2 }}>
                        {group.shopName}
                    </Typography>
                    <Typography variant='caption' sx={{ color: 'text.disabled' }}>
                        {group.shopCode || '—'} · {group.ordersCount} order{group.ordersCount !== 1 ? 's' : ''} · {group.paymentsCount} payment{group.paymentsCount !== 1 ? 's' : ''}
                    </Typography>
                </Box>
                {/* Amount Summary (Auto-Corrected layout) */}
                <Box sx={{ display: 'flex', gap: 3.5, flexWrap: 'wrap', alignItems: 'center', ml: 'auto' }}>
                    <Box sx={{ textAlign: 'right' }}>
                        <Typography variant='caption' color='text.disabled' sx={{ display: 'block', mb: 0.25, fontWeight: 700, textTransform: 'uppercase', fontSize: '0.62rem', letterSpacing: 0.8 }}>Total Bill</Typography>
                        <Typography variant='body1' fontWeight={800} color='text.primary' sx={{ fontSize: '1.05rem', letterSpacing: -0.2 }}>{formatCurrency(group.totalAmount)}</Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                        <Typography variant='caption' color='text.disabled' sx={{ display: 'block', mb: 0.25, fontWeight: 700, textTransform: 'uppercase', fontSize: '0.62rem', letterSpacing: 0.8 }}>Collected</Typography>
                        <Typography variant='body1' fontWeight={800} color='success.main' sx={{ fontSize: '1.05rem', letterSpacing: -0.2 }}>{formatCurrency(group.totalCollected)}</Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right', minWidth: 80 }}>
                        <Typography variant='caption' color='text.disabled' sx={{ display: 'block', mb: 0.25, fontWeight: 700, textTransform: 'uppercase', fontSize: '0.62rem', letterSpacing: 0.8 }}>Pending</Typography>
                        <Typography variant='body1' fontWeight={900} sx={{ color: hasPending ? 'error.main' : 'success.main', fontSize: '1.05rem', letterSpacing: -0.2 }}>
                            {formatCurrency(group.pendingAmount)}
                        </Typography>
                    </Box>
                </Box>

                {/* Status + Actions */}
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexShrink: 0, ml: 2 }}>
                    <Chip
                        label={group.status}
                        size='small'
                        color={group.status === 'Paid' ? 'success' : group.status === 'Partial' ? 'warning' : 'error'}
                        sx={{ fontSize: '0.65rem', height: 22, fontWeight: 700 }}
                    />
                    <Button
                        size='small'
                        variant='contained'
                        color='success'
                        startIcon={<AddIcon />}
                        disabled={group.orders.length === 0}
                        onClick={() => onRecord(group as any)}
                        sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.78rem', borderRadius: 1.5 }}
                    >
                        Collect
                    </Button>
                    <Tooltip title={ordersOpen ? 'Hide Orders' : 'View Orders & History'}>
                        <IconButton
                            size='small'
                            onClick={() => setOrdersOpen(p => !p)}
                            sx={{ color: 'text.secondary', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 1 }}
                        >
                            {ordersOpen ? <ExpandLessIcon fontSize='small' /> : <ExpandMoreIcon fontSize='small' />}
                        </IconButton>
                    </Tooltip>
                </Box>
            </Box>

            {/* ── Progress Bar ── */}
            <Box sx={{ px: 2.5, pb: 1.25 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <LinearProgress
                        variant='determinate'
                        value={pct}
                        color={isComplete ? 'success' : pct > 0 ? 'primary' : 'error'}
                        sx={{
                            flex: 1, height: 6, borderRadius: 3,
                            bgcolor: 'rgba(255,255,255,0.06)',
                            '& .MuiLinearProgress-bar': { borderRadius: 3 },
                        }}
                    />
                    <Typography variant='caption' sx={{ color: statusColor, fontWeight: 700, minWidth: 34, textAlign: 'right' }}>
                        {pct}%
                    </Typography>
                </Box>
            </Box>

            {/* ── Details (expandable) ── */}
            <Collapse in={ordersOpen}>
                <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />
                <Box sx={{ px: 0, pb: 2 }}>

                    {/* Orders Section */}
                    {group.ordersCount > 0 && (
                        <>
                            <Box sx={{ px: 2.5, py: 1.5 }}>
                                <Typography variant='caption' color='primary' fontWeight={700} sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                    Orders ({group.ordersCount})
                                </Typography>
                            </Box>
                            <TableContainer sx={{ overflowX: isMobile ? 'auto' : 'visible' }}>
                                <Table size='small' sx={{ minWidth: isMobile ? 640 : 'auto' }}>
                                    <TableHead>
                                        <TableRow sx={{ bgcolor: 'rgba(255,255,255,0.025)' }}>
                                            {['Order', 'Vehicle', 'Status', 'Total Bill'].map((h, i) => (
                                                <TableCell
                                                    key={h}
                                                    align={i === 3 ? 'right' : 'left'}
                                                    sx={{ color: 'text.secondary', fontSize: '0.68rem', fontWeight: 700, py: 0.75, borderColor: 'rgba(255,255,255,0.06)', textTransform: 'uppercase', letterSpacing: 0.5 }}
                                                >
                                                    {h}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {group.orders.map(order => (
                                            <OrderRow
                                                key={order.orderId}
                                                order={order}
                                            />
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </>
                    )}

                    {/* Payments/Collections Section */}
                    {group.paymentsCount > 0 && (
                        <>
                            <Box sx={{ px: 2.5, py: 1.5, mt: 1 }}>
                                <Typography variant='caption' color='primary' fontWeight={700} sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                    Payments History ({group.paymentsCount})
                                </Typography>
                            </Box>
                            <TableContainer sx={{ overflowX: isMobile ? 'auto' : 'visible' }}>
                                <Table size='small' sx={{ minWidth: isMobile ? 640 : 'auto' }}>
                                    <TableHead>
                                        <TableRow sx={{ bgcolor: 'rgba(255,255,255,0.025)' }}>
                                            {['Date', 'Source', 'Agent', 'Vehicle', 'Mode', 'Ref No.', 'Amount', 'Status', ''].map((h, i) => (
                                                <TableCell
                                                    key={h || `pay-act-${i}`}
                                                    align={h === 'Amount' ? 'right' : h === '' ? 'center' : 'left'}
                                                    sx={{ color: 'text.secondary', fontSize: '0.68rem', fontWeight: 700, py: 0.75, borderColor: 'rgba(255,255,255,0.06)', textTransform: 'uppercase', letterSpacing: 0.5 }}
                                                >
                                                    {h}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {(group.raw.collections || [])
                                            .sort((a, b) => new Date(b.collectedAt || 0).getTime() - new Date(a.collectedAt || 0).getTime())
                                            .map(r => (
                                                <RecordRow
                                                    key={r.id}
                                                    record={r as any}
                                                    onEdit={(rec) => onEditRecord(group, rec)}
                                                    onVerify={onVerifyRecord}
                                                />
                                            ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </>
                    )}

                    {group.ordersCount === 0 && group.paymentsCount === 0 && (
                        <Box sx={{ px: 2.5, py: 3, textAlign: 'center' }}>
                            <Typography variant='body2' color='text.secondary'>
                                No orders or payments found for this shop.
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
                referenceNumber: data.referenceNumber ?? null,
            };
            updateMutation.mutate({ id: String(selectedRecord.id), data: updatePayload });
        } else {
            createMutation.mutate({ data });
        }
    }, [createMutation, updateMutation, selectedRecord]);

    // Group by shop
    const filteredCollections = useMemo(() => {
        if (!searchQuery) return collections;
        const q = searchQuery.toLowerCase();
        return collections.filter(c =>
            c.shopName?.toLowerCase().includes(q) ||
            c.shopCode?.toLowerCase().includes(q)
        );
    }, [collections, searchQuery]);

    const shopGroups = useMemo<ShopGroupRow[]>(() => {
        return filteredCollections.map(c => ({
            shopId: c.shopId || 0,
            shopCode: c.shopCode || '',
            shopName: c.shopName || 'Unknown Shop',
            totalAmount: Number(c.totalAmount || 0),
            totalCollected: Number(c.totalCollected || 0),
            pendingAmount: Number(c.pendingAmount || 0),
            paymentsCount: c.collectionsCount || 0,
            ordersCount: (c.orders || []).length,
            orders: c.orders as any || [],
            status: c.collectionStatus as any || 'Paid',
            raw: c
        })).sort((a, b) => {
            const p = { Unpaid: 0, Partial: 1, Paid: 2 } as any;
            return p[a.status] - p[b.status];
        });
    }, [filteredCollections]);

    const collectionRate = summary?.totalAmount && summary.totalAmount > 0
        ? Math.min(100, Math.round((Number(summary.totalCollected ?? 0) / Number(summary.totalAmount)) * 100))
        : 0;

    const isSubmitting = createMutation.isPending || updateMutation.isPending;

    return (
        <Box sx={{ width: '100%' }}>
            {/* Header Row */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography variant='h5' fontWeight={800} sx={{ color: 'text.primary', letterSpacing: -0.5 }}>
                        💸 Collections
                    </Typography>
                </Box>
                <TextField
                    size="small"
                    placeholder="Search vehicles, shops..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    sx={{
                        width: 250,
                        '& .MuiInputBase-root': {
                            height: 32,
                            fontSize: '0.875rem',
                            bgcolor: 'rgba(255,255,255,0.05)',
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
            <Box sx={{ mb: 3, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                <Box>
                    <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
                        All payments are stored in the collections table · grouped by shop below
                    </Typography>
                </Box>
            </Box>

            {/* ── Summary Cards ── */}
            {summary && (
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr 1fr', sm: '1fr 1fr 1fr 1fr' },
                        gap: 1.5,
                        mb: 2.5,
                    }}
                >
                    {[
                        { label: 'Total Due', value: formatCurrency(summary.totalAmount), color: '#e1e1e1', bg: 'rgba(255,255,255,0.04)' },
                        { label: 'Collected', value: formatCurrency(summary.totalCollected), color: '#4caf50', bg: 'rgba(76,175,80,0.07)' },
                        { label: 'Pending', value: formatCurrency(summary.totalPending), color: '#ef5350', bg: 'rgba(239,83,80,0.07)' },
                        { label: `${collectionRate}% Collected`, value: `${summary.paidCount ?? 0} Paid · ${summary.partialCount ?? 0} Partial · ${summary.unpaidCount ?? 0} Unpaid`, color: '#42a5f5', bg: 'rgba(66,165,245,0.07)' },
                    ].map(item => (
                        <Box
                            key={item.label}
                            sx={{
                                bgcolor: item.bg,
                                border: '1px solid rgba(255,255,255,0.07)',
                                borderRadius: 2,
                                px: 2,
                                py: 1.5,
                            }}
                        >
                            <Typography variant='caption' sx={{ color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: 0.5 }}>
                                {item.label}
                            </Typography>
                            <Typography variant='h6' fontWeight={800} sx={{ color: item.color, mt: 0.25, fontSize: '1.1rem' }}>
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
                        mb: 3, px: 2.5, py: 1.5,
                        bgcolor: '#16191e',
                        border: '1px solid rgba(255,255,255,0.07)',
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
            {collections.length === 0 ? (
                <Alert severity='info' sx={{ bgcolor: '#16191e', color: 'text.primary', border: '1px solid rgba(255,255,255,0.08)' }}>
                    No orders found. All payments will appear here once orders are created.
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

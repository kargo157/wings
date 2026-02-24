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
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import HistoryIcon from '@mui/icons-material/History';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import StoreIcon from '@mui/icons-material/Store';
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

const orderStatusColors = {
    Ordered: 'default',
    'Out For Delivery': 'info',
    Delivered: 'success',
    Cancelled: 'error',
} as const;

const recordStatusColors = {
    Collected: 'success',
    Verified: 'success',
    Pending: 'default',
    Cancelled: 'error',
} as const;

const formatCurrency = (value: number | undefined | null) =>
    `₹${Number(value ?? 0).toLocaleString('en-IN')}`;

const formatDate = (val: string | undefined | null) =>
    val ? new Date(val).toLocaleDateString('en-IN') : '—';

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

interface ShopGroupRow {
    shopId: string;
    shopCode: string;
    shopName: string;
    totalAmount: number;
    totalCollected: number;
    pendingAmount: number;
    paymentsCount: number;
    ordersCount: number;
    orders: CollectionOrderView[];
    status: 'Paid' | 'Partial' | 'Unpaid';
    lastPayment: string | null;
}

// ─── Order sub-row with expandable collection history ─────────────────────────
interface OrderRowProps {
    order: CollectionOrderView;
    onEditRecord: (o: CollectionOrderView, r: CollectionRecord) => void;
}

const OrderRow: FC<OrderRowProps> = ({ order, onEditRecord }) => {
    const [histOpen, setHistOpen] = useState(false);
    const activeRecords = (order.collections || []).filter(r => r.status !== 'Cancelled');
    const allRecords = [...(order.collections || [])].sort(
        (a: CollectionRecord, b: CollectionRecord) => new Date(b.collectedAt || 0).getTime() - new Date(a.collectedAt || 0).getTime(),
    );

    return (
        <>
            {/* Orders row */}
            <TableRow
                sx={{
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.03)' },
                    borderBottom: histOpen ? 'none' : undefined,
                }}
            >
                <TableCell sx={{ color: 'text.primary', fontWeight: 500 }}>{order.orderCode}</TableCell>
                <TableCell sx={{ color: 'text.secondary' }}>{order.vehicle?.registrationNumber || '—'}</TableCell>
                <TableCell>
                    <Chip
                        label={order.orderStatus}
                        size='small'
                        color={orderStatusColors[order.orderStatus as keyof typeof orderStatusColors] || 'default'}
                        sx={{ fontSize: '0.7rem' }}
                    />
                </TableCell>
                <TableCell sx={{ color: 'text.primary', fontWeight: 600 }} align='right'>
                    {formatCurrency(order.totalAmount)}
                </TableCell>
                <TableCell
                    align='right'
                    sx={{
                        color: (order.pendingAmount ?? 0) > 0 ? 'text.secondary' : 'success.main',
                        fontWeight: 500,
                    }}
                >
                    {formatCurrency(order.pendingAmount)}
                </TableCell>
            </TableRow>

            {/* Collection History toggle row */}
            <TableRow sx={{ bgcolor: 'rgba(255,255,255,0.01)' }}>
                <TableCell colSpan={5} sx={{ py: 0.5, px: 2 }}>
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            cursor: 'pointer',
                            width: 'fit-content',
                        }}
                        onClick={() => setHistOpen(p => !p)}
                    >
                        <Typography variant='caption' color='primary' sx={{ fontWeight: 600 }}>
                            Collection History ({activeRecords.length})
                        </Typography>
                        {histOpen ? (
                            <KeyboardArrowUpIcon sx={{ fontSize: 16, color: 'primary.main' }} />
                        ) : (
                            <KeyboardArrowDownIcon sx={{ fontSize: 16, color: 'primary.main' }} />
                        )}
                    </Box>
                </TableCell>
            </TableRow>

            {/* Collection history sub-table */}
            <TableRow>
                <TableCell colSpan={5} sx={{ p: 0, border: 'none' }}>
                    <Collapse in={histOpen} timeout='auto'>
                        <Box sx={{ px: 2, pb: 1.5, bgcolor: 'rgba(0,0,0,0.15)' }}>
                            {allRecords.length === 0 ? (
                                <Typography variant='caption' color='text.disabled' sx={{ display: 'block', py: 1 }}>
                                    No collection records yet.
                                </Typography>
                            ) : (
                                <Table size='small'>
                                    <TableHead>
                                        <TableRow>
                                            {['Date', 'Source', 'Agent', 'Vehicle', 'Mode', 'Reference', 'Amount', 'Status'].map(h => (
                                                <TableCell
                                                    key={h}
                                                    sx={{ color: 'text.secondary', fontSize: '0.7rem', fontWeight: 700, borderColor: 'rgba(255,255,255,0.06)', py: 0.75 }}
                                                >
                                                    {h}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {allRecords.map((r: CollectionRecord) => (
                                            <TableRow
                                                key={r.id}
                                                sx={{ opacity: r.status === 'Cancelled' ? 0.45 : 1, cursor: 'pointer', '&:hover': { bgcolor: 'rgba(255,255,255,0.03)' } }}
                                                onClick={() => r.status !== 'Cancelled' && onEditRecord(order, r)}
                                            >
                                                <TableCell sx={{ color: 'text.secondary', fontSize: '0.78rem', borderColor: 'rgba(255,255,255,0.04)', py: 0.6 }}>
                                                    {formatDate(r.collectedAt)}
                                                </TableCell>
                                                <TableCell sx={{ fontSize: '0.78rem', borderColor: 'rgba(255,255,255,0.04)', py: 0.6 }}>
                                                    {r.source || '—'}
                                                </TableCell>
                                                <TableCell sx={{ color: 'text.secondary', fontSize: '0.78rem', borderColor: 'rgba(255,255,255,0.04)', py: 0.6 }}>
                                                    {r.collectedBy
                                                        ? (`${r.collectedBy.firstName || ''} ${r.collectedBy.lastName || ''}`.trim() || r.collectedBy.username)
                                                        : '—'}
                                                </TableCell>
                                                <TableCell sx={{ color: 'text.secondary', fontSize: '0.78rem', borderColor: 'rgba(255,255,255,0.04)', py: 0.6 }}>
                                                    {r.vehicle?.registrationNumber || '—'}
                                                </TableCell>
                                                <TableCell sx={{ fontSize: '0.78rem', borderColor: 'rgba(255,255,255,0.04)', py: 0.6 }}>
                                                    {r.paymentMode || '—'}
                                                </TableCell>
                                                <TableCell sx={{ color: 'text.secondary', fontSize: '0.78rem', borderColor: 'rgba(255,255,255,0.04)', py: 0.6, maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {r.referenceNumber || '—'}
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 700, fontSize: '0.78rem', color: r.status === 'Cancelled' ? 'text.disabled' : 'success.main', borderColor: 'rgba(255,255,255,0.04)', py: 0.6 }}>
                                                    {formatCurrency(r.amountCollected)}
                                                </TableCell>
                                                <TableCell sx={{ borderColor: 'rgba(255,255,255,0.04)', py: 0.6 }}>
                                                    <Chip
                                                        label={r.status}
                                                        size='small'
                                                        color={recordStatusColors[r.status as keyof typeof recordStatusColors] || 'default'}
                                                        sx={{ fontSize: '0.65rem', height: 20 }}
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </Box>
                    </Collapse>
                </TableCell>
            </TableRow>
        </>
    );
};

// ─── Shop Card ─────────────────────────────────────────────────────────────────
interface ShopCardProps {
    group: ShopGroupRow;
    onRecord: (o: CollectionOrderView) => void;
    onEditRecord: (o: CollectionOrderView, r: CollectionRecord) => void;
}

const ShopCard: FC<ShopCardProps> = ({ group, onRecord, onEditRecord }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [ordersOpen, setOrdersOpen] = useState(false);
    const [summaryOpen, setSummaryOpen] = useState(false);

    const pct = group.totalAmount > 0
        ? Math.min(100, Math.round((group.totalCollected / group.totalAmount) * 100))
        : 0;
    const isComplete = pct === 100;

    // Derive last payment date from all records
    const allRecords = group.orders.reduce((acc: CollectionRecord[], o) => acc.concat(o.collections || []), []);
    const validRecords = allRecords.filter(r => r.status !== 'Cancelled');
    const lastPayment = validRecords.length > 0
        ? validRecords.sort((a: CollectionRecord, b: CollectionRecord) => new Date(b.collectedAt || 0).getTime() - new Date(a.collectedAt || 0).getTime())[0]?.collectedAt
        : null;

    return (
        <Box
            sx={{
                borderRadius: 2,
                overflow: 'hidden',
                border: '1px solid',
                borderColor: isComplete ? 'rgba(76, 175, 80, 0.35)' : 'rgba(255,255,255,0.08)',
                bgcolor: '#1a1d21',
                mb: 2,
            }}
        >
            {/* ── Card Header ── */}
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    px: 2.5,
                    py: 2,
                    flexWrap: 'wrap',
                }}
            >
                {/* Avatar */}
                <Avatar
                    sx={{
                        width: 44,
                        height: 44,
                        bgcolor: isComplete ? 'success.dark' : '#2a3a54',
                        color: isComplete ? 'success.light' : 'primary.light',
                        border: '2px solid',
                        borderColor: isComplete ? 'success.main' : 'primary.dark',
                        flexShrink: 0,
                    }}
                >
                    <StoreIcon fontSize='small' />
                </Avatar>

                {/* Name & Code */}
                <Box sx={{ flex: 1, minWidth: 140 }}>
                    <Typography variant='subtitle1' fontWeight={700} sx={{ color: 'text.primary', lineHeight: 1.2 }}>
                        {group.shopName}
                    </Typography>
                    <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                        {group.shopCode || '—'}
                    </Typography>
                </Box>

                {/* Action Buttons */}
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center', ml: 'auto' }}>
                    <Button
                        size='small'
                        variant='contained'
                        color='success'
                        startIcon={<AddIcon />}
                        disabled={group.orders.every(o => o.orderStatus === 'Ordered')}
                        onClick={() => {
                            const firstCollectable = group.orders.find(o => o.orderStatus !== 'Ordered');
                            if (firstCollectable) {onRecord(firstCollectable);}
                        }}
                        sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.8rem', borderRadius: 1.5 }}
                    >
                        Collect Payment
                    </Button>
                    <Tooltip title='View History'>
                        <Button
                            size='small'
                            variant='outlined'
                            startIcon={<HistoryIcon />}
                            onClick={() => setOrdersOpen(p => !p)}
                            sx={{ textTransform: 'none', fontSize: '0.8rem', borderRadius: 1.5, color: 'text.secondary', borderColor: 'rgba(255,255,255,0.15)' }}
                        >
                            View History
                        </Button>
                    </Tooltip>
                    <Tooltip title='Export (coming soon)'>
                        <Button
                            size='small'
                            variant='outlined'
                            startIcon={<FileDownloadIcon />}
                            sx={{ textTransform: 'none', fontSize: '0.8rem', borderRadius: 1.5, color: 'text.secondary', borderColor: 'rgba(255,255,255,0.15)' }}
                        >
                            Export
                        </Button>
                    </Tooltip>
                    <Tooltip title={summaryOpen ? 'Hide Summary' : 'Show Summary'}>
                        <IconButton
                            size='small'
                            onClick={() => setSummaryOpen(p => !p)}
                            sx={{ color: 'text.secondary', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 1 }}
                        >
                            {summaryOpen ? <ExpandLessIcon fontSize='small' /> : <ExpandMoreIcon fontSize='small' />}
                        </IconButton>
                    </Tooltip>
                    <Tooltip title={ordersOpen ? 'Collapse' : 'Expand Orders'}>
                        <IconButton
                            size='small'
                            onClick={() => setOrdersOpen(p => !p)}
                            sx={{ color: 'text.secondary', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 1 }}
                        >
                            {ordersOpen ? <KeyboardArrowUpIcon fontSize='small' /> : <KeyboardArrowDownIcon fontSize='small' />}
                        </IconButton>
                    </Tooltip>
                </Box>
            </Box>

            {/* ── Progress Bar Row ── */}
            <Box
                sx={{
                    px: 2.5,
                    pb: 1.5,
                    display: 'flex',
                    flexDirection: { xs: 'column', md: 'row' },
                    gap: 2,
                    alignItems: { md: 'center' },
                    borderTop: '1px solid rgba(255,255,255,0.06)',
                    pt: 1.5,
                }}
            >
                {/* Left: amounts + bar */}
                <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', gap: 3, mb: 1, flexWrap: 'wrap' }}>
                        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                            Total: <strong style={{ color: '#e1e1e1' }}>{formatCurrency(group.totalAmount)}</strong>
                        </Typography>
                        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                            Paid: <strong style={{ color: '#4caf50' }}>{formatCurrency(group.totalCollected)}</strong>
                        </Typography>
                        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                            Pending:{' '}
                            <strong style={{ color: group.pendingAmount > 0 ? '#ef5350' : '#4caf50' }}>
                                {formatCurrency(group.pendingAmount)}
                            </strong>
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <LinearProgress
                            variant='determinate'
                            value={pct}
                            color={isComplete ? 'success' : pct > 0 ? 'primary' : 'error'}
                            sx={{
                                flex: 1,
                                height: 8,
                                borderRadius: 4,
                                bgcolor: 'rgba(255,255,255,0.08)',
                                '& .MuiLinearProgress-bar': { borderRadius: 4 },
                            }}
                        />
                        <Typography variant='caption' sx={{ color: 'text.secondary', minWidth: 32, textAlign: 'right' }}>
                            {pct}%
                        </Typography>
                    </Box>
                </Box>

                {/* Right: status chips */}
                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Typography variant='caption' sx={{ color: 'text.secondary' }}>Status</Typography>
                        <Box
                            sx={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                bgcolor: group.status === 'Paid' ? 'success.main' : group.status === 'Partial' ? 'warning.main' : 'error.main',
                            }}
                        />
                    </Box>
                    <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                        {group.ordersCount} <StoreIcon sx={{ fontSize: 10, verticalAlign: 'middle' }} />
                    </Typography>
                    <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                        Payments: {group.paymentsCount}
                    </Typography>
                </Box>
            </Box>

            {/* ── Collection Summary (collapsible panel) ── */}
            <Collapse in={summaryOpen}>
                <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />
                <Box sx={{ px: 2.5, py: 2, bgcolor: 'rgba(0,0,0,0.2)' }}>
                    <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, mb: 1.5, display: 'block' }}>
                        Collection Summary
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant='body2' sx={{ color: 'text.secondary' }}>Total Due</Typography>
                            <Typography variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>{formatCurrency(group.totalAmount)}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant='body2' sx={{ color: 'text.secondary' }}>Collected</Typography>
                            <Typography variant='body2' sx={{ color: 'success.main', fontWeight: 600 }}>{formatCurrency(group.totalCollected)}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant='body2' sx={{ color: 'text.secondary' }}>Balance</Typography>
                            <Typography variant='body2' sx={{ color: group.pendingAmount > 0 ? 'error.main' : 'success.main', fontWeight: 600 }}>{formatCurrency(group.pendingAmount)}</Typography>
                        </Box>
                        <Divider sx={{ my: 0.5, borderColor: 'rgba(255,255,255,0.06)' }} />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant='body2' sx={{ color: 'text.secondary' }}>Last Payment</Typography>
                            <Typography variant='body2' sx={{ color: 'text.primary' }}>{lastPayment ? formatDate(lastPayment) : '—'}</Typography>
                        </Box>
                    </Box>
                </Box>
            </Collapse>

            {/* ── Status Row (always visible: collection status + orders summary) ── */}
            <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />
            <Box sx={{ px: 2.5, py: 1.25, display: 'flex', gap: 3, flexWrap: 'wrap', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 600 }}>Status</Typography>
                    <Box
                        sx={{
                            width: 8, height: 8, borderRadius: '50%',
                            bgcolor: group.status === 'Paid' ? 'success.main' : group.status === 'Partial' ? 'warning.main' : 'error.main',
                        }}
                    />
                    <Chip
                        label={group.status}
                        size='small'
                        color={group.status === 'Paid' ? 'success' : group.status === 'Partial' ? 'warning' : 'error'}
                        sx={{ fontSize: '0.65rem', height: 18 }}
                    />
                </Box>
                <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                    Orders: {group.ordersCount}
                </Typography>
                <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                    Payments: {group.paymentsCount}
                </Typography>
            </Box>

            {/* ── Orders Table (expandable) ── */}
            <Collapse in={ordersOpen}>
                <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />
                <Box sx={{ px: 0, pb: 0 }}>
                    {/* Orders sub-section header */}
                    <Box sx={{ px: 2.5, pt: 1.5, pb: 0.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box
                            sx={{ display: 'flex', alignItems: 'center', gap: 0.75, cursor: 'pointer' }}
                            onClick={() => setOrdersOpen(p => !p)}
                        >
                            <Typography variant='caption' color='primary' fontWeight={700}>
                                Orders ({group.ordersCount})
                            </Typography>
                            <ExpandLessIcon sx={{ fontSize: 14, color: 'primary.main' }} />
                        </Box>
                        {/* Progress mini bar */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant='caption' sx={{ color: 'text.secondary' }}>{pct}% Collected</Typography>
                            <Box sx={{ width: 90, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <LinearProgress
                                    variant='determinate'
                                    value={pct}
                                    color={isComplete ? 'success' : 'primary'}
                                    sx={{ flex: 1, height: 6, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.08)' }}
                                />
                                {isComplete && (
                                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main', flexShrink: 0 }} />
                                )}
                            </Box>
                        </Box>
                    </Box>

                    <TableContainer sx={{ overflowX: isMobile ? 'auto' : 'visible' }}>
                    <Table size='small' sx={{ tableLayout: isMobile ? 'auto' : 'fixed', minWidth: isMobile ? 560 : 'auto' }}>
                        <TableHead>
                            <TableRow sx={{ bgcolor: 'rgba(255,255,255,0.03)' }}>
                                {['Order', 'Vehicle', 'Status', 'Total', 'Pending'].map((h, i) => (
                                    <TableCell
                                        key={h}
                                        align={i >= 3 ? 'right' : 'left'}
                                        sx={{ color: 'text.secondary', fontSize: '0.72rem', fontWeight: 700, py: 1, borderColor: 'rgba(255,255,255,0.06)', textTransform: 'uppercase', letterSpacing: 0.5 }}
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
                                    onEditRecord={onEditRecord}
                                />
                            ))}
                        </TableBody>
                    </Table>
                    </TableContainer>
                </Box>
            </Collapse>
        </Box>
    );
};

// ─── Main Component ─────────────────────────────────────────────────────────
const CollectionList: FC<CollectionListProps> = ({ collections, summary }) => {
    const queryClient = useQueryClient();
    const [formOpen, setFormOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<CollectionOrderView | null>(null);
    const [selectedRecord, setSelectedRecord] = useState<CollectionRecord | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const createMutation = usePostApiCollections({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiCollectionsQueryKey() });
                setFormOpen(false);
                setSelectedOrder(null);
                setSelectedRecord(null);
                setSuccessMsg('Collection recorded successfully!');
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
                setSelectedOrder(null);
                setSelectedRecord(null);
                setSuccessMsg('Collection updated successfully!');
            },
            onError: (error: unknown) => {
                setErrorMsg(getApiErrorMessage(error, 'Failed to update collection.'));
            },
        },
    });

    const handleRecordClick = useCallback((order: CollectionOrderView) => {
        setSelectedOrder(order);
        setSelectedRecord(null);
        setFormOpen(true);
    }, []);

    const handleEditRecord = useCallback((order: CollectionOrderView, record: CollectionRecord) => {
        setSelectedOrder(order);
        setSelectedRecord(record);
        setFormOpen(true);
    }, []);

    const handleFormSubmit = useCallback((data: CollectionInput) => {
        if (selectedRecord) {
            updateMutation.mutate({ id: String(selectedRecord.id), data: data as CollectionUpdateInput });
        } else {
            createMutation.mutate({ data });
        }
    }, [createMutation, updateMutation, selectedRecord]);

    const shopGroups = useMemo<ShopGroupRow[]>(() => {
        const map = new Map<string, ShopGroupRow>();
        collections.forEach(order => {
            const key = order.shopCode || order.shopName || `Order-${order.orderId}`;
            if (!map.has(key)) {
                map.set(key, {
                    shopId: key,
                    shopCode: order.shopCode || '',
                    shopName: order.shopName || 'Unknown Shop',
                    totalAmount: 0,
                    totalCollected: 0,
                    pendingAmount: 0,
                    paymentsCount: 0,
                    ordersCount: 0,
                    orders: [],
                    status: 'Paid',
                    lastPayment: null,
                });
            }
            const group = map.get(key)!;
            group.totalAmount += Number(order.totalAmount || 0);
            group.totalCollected += Number(order.totalCollected || 0);
            group.pendingAmount += Number(order.pendingAmount || 0);
            group.ordersCount += 1;

            const validRecords = (order.collections || []).filter(c => c.status !== 'Cancelled');
            group.paymentsCount += validRecords.length;
            group.orders.push(order);

            group.status = group.pendingAmount <= 0 ? 'Paid' : group.totalCollected > 0 ? 'Partial' : 'Unpaid';
        });
        return Array.from(map.values());
    }, [collections]);

    const collectionRate = summary?.totalAmount && summary.totalAmount > 0
        ? Math.min(100, Math.round((Number(summary.totalCollected ?? 0) / Number(summary.totalAmount)) * 100))
        : 0;

    return (
        <Box sx={{ width: '100%' }}>
            {/* ── Page Header ── */}
            <Box sx={{ mb: 3 }}>
                <Typography variant='h5' fontWeight={700} sx={{ color: 'text.primary' }}>
                    Collections
                </Typography>
                <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
                    Track and record payment collections from shops and vehicle drivers.
                </Typography>
            </Box>

            {/* ── Global Summary Pill ── */}
            {summary && (
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr 1fr', md: '1fr 1fr 1fr 1fr' },
                        gap: 1.5,
                        mb: 3,
                    }}
                >
                    {[
                        { label: 'Total Due', value: formatCurrency(summary.totalAmount), color: '#e1e1e1' },
                        { label: 'Collected', value: formatCurrency(summary.totalCollected), color: '#4caf50' },
                        { label: 'Pending', value: formatCurrency(summary.totalPending), color: '#ef5350' },
                        { label: 'Rate', value: `${collectionRate}%`, color: '#42a5f5' },
                    ].map(item => (
                        <Box
                            key={item.label}
                            sx={{
                                bgcolor: '#1a1d21',
                                border: '1px solid rgba(255,255,255,0.08)',
                                borderRadius: 2,
                                px: 2,
                                py: 1.5,
                            }}
                        >
                            <Typography variant='caption' sx={{ color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: 0.5 }}>
                                {item.label}
                            </Typography>
                            <Typography variant='h6' fontWeight={700} sx={{ color: item.color, mt: 0.25 }}>
                                {item.value}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            )}

            {/* ── Overall progress ── */}
            {summary?.totalAmount && summary.totalAmount > 0 && (
                <Box
                    sx={{
                        mb: 3,
                        px: 2.5,
                        py: 1.75,
                        bgcolor: '#1a1d21',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: 2,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                    }}
                >
                    <Typography variant='body2' sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
                        Overall Progress
                    </Typography>
                    <LinearProgress
                        variant='determinate'
                        value={collectionRate}
                        color={collectionRate === 100 ? 'success' : collectionRate > 50 ? 'primary' : 'warning'}
                        sx={{ flex: 1, height: 8, borderRadius: 4, bgcolor: 'rgba(255,255,255,0.08)' }}
                    />
                    <Typography variant='body2' fontWeight={700} sx={{ color: 'text.primary', minWidth: 36 }}>
                        {collectionRate}%
                    </Typography>
                </Box>
            )}

            {/* ── Shop Cards ── */}
            {collections.length === 0 ? (
                <Alert severity='info' sx={{ bgcolor: '#1a1d21', color: 'text.primary', border: '1px solid rgba(255,255,255,0.08)' }}>
                    No collection records found.
                </Alert>
            ) : (
                shopGroups.map(group => (
                    <ShopCard
                        key={group.shopId}
                        group={group}
                        onRecord={handleRecordClick}
                        onEditRecord={handleEditRecord}
                    />
                ))
            )}

            {/* ── Collection Form Dialog ── */}
            {formOpen && (
                <CollectionForm
                    open={formOpen}
                    order={selectedOrder}
                    record={selectedRecord}
                    onClose={() => { setFormOpen(false); setSelectedOrder(null); setSelectedRecord(null); }}
                    onSubmit={handleFormSubmit}
                    isSubmitting={createMutation.isPending || updateMutation.isPending}
                />
            )}

            {/* ── Snackbars ── */}
            <Snackbar open={!!successMsg} autoHideDuration={4000} onClose={() => setSuccessMsg(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert severity='success' onClose={() => setSuccessMsg(null)}>{successMsg}</Alert>
            </Snackbar>
            <Snackbar open={!!errorMsg} autoHideDuration={6000} onClose={() => setErrorMsg(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert severity='error' onClose={() => setErrorMsg(null)}>{errorMsg}</Alert>
            </Snackbar>
        </Box>
    );
};

export default CollectionList;

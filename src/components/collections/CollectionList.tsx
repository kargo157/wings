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
    Card,
    CardContent,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Badge,
    Avatar,
} from '@mui/material';
import PaymentsIcon from '@mui/icons-material/Payments';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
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

const statusColors = {
    Paid: 'success',
    Partial: 'warning',
    Unpaid: 'error',
    Pending: 'default',
} as const;

const orderStatusColors = {
    Ordered: 'default',
    'Out For Delivery': 'info',
    Delivered: 'success',
    Cancelled: 'error',
} as const;

const recordStatusColors = {
    Collected: 'primary',
    Verified: 'success',
    Pending: 'default',
    Cancelled: 'error',
} as const;

const formatCurrency = (value: number | undefined | null) =>
    `₹${Number(value ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

interface SummaryCardProps {
    title: string;
    value: string;
    sub?: string;
    icon: React.ReactNode;
    color: 'primary' | 'success' | 'warning' | 'error' | 'info';
}

const SummaryCard: FC<SummaryCardProps> = ({ title, value, sub, icon, color }) => (
    <Card
        elevation={0}
        sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
            height: '100%',
            transition: 'box-shadow 0.2s',
            '&:hover': { boxShadow: 3 },
        }}
    >
        <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        {title}
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700, mt: 0.5, color: `${color}.main` }}>
                        {value}
                    </Typography>
                    {sub && <Typography variant="caption" color="text.secondary">{sub}</Typography>}
                </Box>
                <Box
                    sx={{
                        width: 44, height: 44, borderRadius: 2,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        bgcolor: `${color}.light`, color: `${color}.dark`,
                    }}
                >
                    {icon}
                </Box>
            </Box>
        </CardContent>
    </Card>
);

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
}

interface CollectionHistoryRowProps {
    records: CollectionRecord[];
    onEdit?: (record: CollectionRecord) => void;
}

const CollectionHistoryRow: FC<CollectionHistoryRowProps> = ({ records, onEdit }) => {
    if (!records || records.length === 0) {
        return (
            <Box sx={{ p: 2 }}>
                <Typography variant="body2" color="text.secondary" fontStyle="italic">
                    No collection records yet. Click the payment icon to record a collection.
                </Typography>
            </Box>
        );
    }
    return (
        <Box sx={{ p: 1.5 }}>
            <Table size="small">
                <TableHead>
                    <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Source</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Agent</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Vehicle</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Mode</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Reference</TableCell>
                        <TableCell sx={{ fontWeight: 600 }} align="right">Amount</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}></TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {records.map(r => (
                        <TableRow key={r.id} sx={{ opacity: r.status === 'Cancelled' ? 0.5 : 1 }}>
                            <TableCell>
                                {r.collectedAt ? new Date(r.collectedAt).toLocaleDateString('en-IN') : '—'}
                            </TableCell>
                            <TableCell>
                                <Chip
                                    label={r.source || '—'}
                                    size="small"
                                    variant="outlined"
                                    color={r.source === 'Vehicle' ? 'secondary' : 'default'}
                                />
                            </TableCell>
                            <TableCell>
                                {r.collectedBy
                                    ? `${r.collectedBy.firstName || ''} ${r.collectedBy.lastName || ''}`.trim() || r.collectedBy.username
                                    : '—'}
                            </TableCell>
                            <TableCell>{r.vehicle?.registrationNumber || '—'}</TableCell>
                            <TableCell>{r.paymentMode || '—'}</TableCell>
                            <TableCell sx={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {r.referenceNumber || '—'}
                            </TableCell>
                            <TableCell align="right">
                                <Typography variant="body2" fontWeight={600} color={r.status === 'Cancelled' ? 'text.disabled' : 'success.main'}>
                                    {formatCurrency(r.amountCollected)}
                                </Typography>
                            </TableCell>
                            <TableCell>
                                <Chip
                                    label={r.status}
                                    size="small"
                                    color={recordStatusColors[r.status as keyof typeof recordStatusColors] as any || 'default'}
                                />
                            </TableCell>
                            <TableCell>
                                <Tooltip title={r.status === 'Cancelled' ? 'Cancelled' : 'Edit Payment'}>
                                    <span>
                                        <IconButton
                                            size="small"
                                            onClick={() => onEdit && onEdit(r)}
                                            disabled={r.status === 'Cancelled'}
                                            color="primary"
                                        >
                                            <PaymentsIcon fontSize="small" />
                                        </IconButton>
                                    </span>
                                </Tooltip>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </Box>
    );
};

const CollectionList: FC<CollectionListProps> = ({ collections, summary }) => {
    const queryClient = useQueryClient();
    const [formOpen, setFormOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<CollectionOrderView | null>(null);
    const [selectedRecord, setSelectedRecord] = useState<CollectionRecord | null>(null);
    const [expandedRow, setExpandedRow] = useState<string | null>(null);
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
            onError: (error: any) => {
                const msg = error?.response?.data?.message || 'Failed to record collection.';
                setErrorMsg(msg);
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
            onError: (error: any) => {
                const msg = error?.response?.data?.message || 'Failed to update collection.';
                setErrorMsg(msg);
            },
        }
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

    const toggleExpand = useCallback((orderId: string) => {
        setExpandedRow(prev => prev === orderId ? null : orderId);
    }, []);

    const shopGroups = useMemo(() => {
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
                    status: 'Paid'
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

            if (group.pendingAmount <= 0) {
                group.status = 'Paid';
            } else if (group.totalCollected > 0) {
                group.status = 'Partial';
            } else {
                group.status = 'Unpaid';
            }
        });
        return Array.from(map.values());
    }, [collections]);

    const collectionRate = summary?.totalAmount && summary.totalAmount > 0
        ? Math.min(100, Math.round((Number(summary.totalCollected ?? 0) / Number(summary.totalAmount)) * 100))
        : 0;


    return (
        <Box sx={{ width: '100%' }}>
            {/* Header */}
            <Box sx={{ mb: 3, p: 2.5, bgcolor: 'background.paper', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h5" fontWeight={700} gutterBottom>Collections Management</Typography>
                <Typography variant="body2" color="text.secondary">
                    Track and record payment collections from shops and vehicle drivers.
                    Each order can have multiple partial payments. Click the expand icon to see collection history.
                </Typography>
            </Box>

            {/* Summary cards */}
            {summary && (
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' }, gap: 2, mb: 3 }}>
                    <SummaryCard title="Total Collectible" value={formatCurrency(summary.totalAmount)} sub={`${summary.totalOrders ?? 0} orders`} icon={<PaymentsIcon />} color="primary" />
                    <SummaryCard title="Total Collected" value={formatCurrency(summary.totalCollected)} sub={`${collectionRate}% collection rate`} icon={<CheckCircleIcon />} color="success" />
                    <SummaryCard title="Pending Collection" value={formatCurrency(summary.totalPending)} sub={`${(summary.unpaidCount ?? 0) + (summary.partialCount ?? 0)} orders`} icon={<PendingActionsIcon />} color="warning" />
                    <SummaryCard title="Collection Rate" value={`${collectionRate}%`} sub={`${summary.paidCount ?? 0} paid · ${summary.partialCount ?? 0} partial`} icon={<TrendingUpIcon />} color="info" />
                </Box>
            )}

            {/* Progress bar */}
            {summary?.totalAmount && summary.totalAmount > 0 && (
                <Box sx={{ mb: 3, p: 2, bgcolor: 'background.paper', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2" fontWeight={600}>Overall Collection Progress</Typography>
                        <Typography variant="body2" color="text.secondary">{collectionRate}%</Typography>
                    </Box>
                    <LinearProgress
                        variant="determinate"
                        value={collectionRate}
                        color={collectionRate === 100 ? 'success' : collectionRate > 50 ? 'primary' : 'warning'}
                        sx={{ height: 10, borderRadius: 5 }}
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                        <Typography variant="caption" color="success.main">Collected: {formatCurrency(summary.totalCollected)}</Typography>
                        <Typography variant="caption" color="warning.main">Pending: {formatCurrency(summary.totalPending)}</Typography>
                    </Box>
                </Box>
            )}

            {/* Status chips */}
            <Box sx={{ mb: 2, display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>Breakdown:</Typography>
                <Chip label={`Paid: ${summary?.paidCount ?? 0}`} color="success" size="small" variant="outlined" />
                <Chip label={`Partial: ${summary?.partialCount ?? 0}`} color="warning" size="small" variant="outlined" />
                <Chip label={`Unpaid: ${summary?.unpaidCount ?? 0}`} color="error" size="small" variant="outlined" />
                <Chip label={`Pending: ${summary?.pendingCount ?? 0}`} size="small" variant="outlined" />
            </Box>

            {/* Data grid */}
            {collections.length === 0 ? (
                <Alert severity="info">No collection records found.</Alert>
            ) : (
                <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {shopGroups.map(group => {
                        const pct = group.totalAmount > 0 ? Math.min(100, Math.round((group.totalCollected / group.totalAmount) * 100)) : 0;
                        const isComplete = pct === 100;
                        const statusColor = statusColors[group.status] || 'default';

                        const allRecords = group.orders.reduce((acc: CollectionRecord[], o: CollectionOrderView) => {
                            return acc.concat(o.collections || []);
                        }, []).sort((a: any, b: any) => new Date(b.collectedAt || 0).getTime() - new Date(a.collectedAt || 0).getTime());

                        return (
                            <Accordion
                                key={group.shopId}
                                expanded={expandedRow === group.shopId}
                                onChange={() => toggleExpand(group.shopId)}
                                elevation={0}
                                sx={{
                                    border: '1px solid',
                                    borderColor: isComplete ? 'success.main' : 'divider',
                                    borderRadius: '12px !important',
                                    '&:before': { display: 'none' },
                                    overflow: 'hidden',
                                }}
                            >
                                <AccordionSummary
                                    expandIcon={<ExpandMoreIcon />}
                                    sx={{
                                        bgcolor: isComplete ? 'success.main' + '14' : 'background.paper',
                                        px: 3,
                                        py: 1,
                                        '& .MuiAccordionSummary-content': {
                                            alignItems: 'center',
                                            gap: 3,
                                            flexWrap: 'wrap',
                                        },
                                    }}
                                >
                                    {/* Shop Icon */}
                                    <Avatar
                                        sx={{
                                            bgcolor: isComplete ? 'success.main' : 'primary.main',
                                            color: 'white',
                                            width: 44,
                                            height: 44,
                                        }}
                                    >
                                        <StoreIcon />
                                    </Avatar>

                                    {/* Shop Name & Code */}
                                    <Box sx={{ flex: 1, minWidth: 200 }}>
                                        <Typography variant="h6" fontWeight={700} lineHeight={1.3}>
                                            {group.shopName}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {group.shopCode || '—'}
                                        </Typography>
                                    </Box>

                                    {/* Amount Details */}
                                    <Box sx={{ flex: 1, minWidth: 160, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                        <Typography variant="body2">
                                            <strong>Total:</strong> {formatCurrency(group.totalAmount)}
                                        </Typography>
                                        <Typography variant="body2" color={group.pendingAmount > 0 ? 'error.main' : 'success.main'}>
                                            <strong>Pending:</strong> {formatCurrency(group.pendingAmount)}
                                        </Typography>
                                    </Box>

                                    {/* Progress Bar */}
                                    <Box sx={{ minWidth: 160, flex: 1 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                            <Typography variant="caption" color="text.secondary">Collection Progress</Typography>
                                            <Typography variant="caption" fontWeight={600}>{pct}%</Typography>
                                        </Box>
                                        <LinearProgress
                                            variant="determinate"
                                            value={pct}
                                            color={pct === 100 ? 'success' : pct > 0 ? 'warning' : 'error'}
                                            sx={{ height: 6, borderRadius: 3 }}
                                        />
                                    </Box>

                                    {/* Status Chips */}
                                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                                        <Badge badgeContent={group.ordersCount} color="default">
                                            <Chip label="Orders" size="small" variant="outlined" sx={{ mr: 1 }} />
                                        </Badge>
                                        <Badge badgeContent={group.paymentsCount} color="info">
                                            <Chip label="Payments" size="small" variant="outlined" />
                                        </Badge>
                                        <Chip label={group.status} size="small" color={statusColor as any} />
                                    </Box>
                                </AccordionSummary>

                                <AccordionDetails sx={{ bgcolor: 'background.default', p: 3, borderTop: '1px solid', borderColor: 'divider' }}>
                                    <Box sx={{ mb: 4 }}>
                                        <Typography variant="subtitle2" color="primary" sx={{ mb: 1 }}>Orders ({group.orders.length})</Typography>
                                        <Table size="small" sx={{ bgcolor: 'background.paper', borderRadius: 1, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
                                            <TableHead>
                                                <TableRow sx={{ bgcolor: 'action.hover' }}>
                                                    <TableCell sx={{ fontWeight: 600 }}>Order</TableCell>
                                                    <TableCell sx={{ fontWeight: 600 }}>Vehicle</TableCell>
                                                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                                    <TableCell sx={{ fontWeight: 600 }} align="right">Total</TableCell>
                                                    <TableCell sx={{ fontWeight: 600 }} align="right">Pending</TableCell>
                                                    <TableCell sx={{ fontWeight: 600 }} align="center">Action</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {group.orders.map((o: any) => (
                                                    <TableRow key={o.orderId} hover>
                                                        <TableCell>{o.orderCode}</TableCell>
                                                        <TableCell>{o.vehicle?.registrationNumber || '—'}</TableCell>
                                                        <TableCell><Chip label={o.orderStatus} color={orderStatusColors[o.orderStatus as keyof typeof orderStatusColors] as any || 'default'} size="small" /></TableCell>
                                                        <TableCell align="right">{formatCurrency(o.totalAmount)}</TableCell>
                                                        <TableCell align="right" sx={{ color: o.pendingAmount > 0 ? 'error.main' : 'text.disabled', fontWeight: o.pendingAmount > 0 ? 600 : 400 }}>{formatCurrency(o.pendingAmount)}</TableCell>
                                                        <TableCell align="center">
                                                            <Tooltip title="Record Payment">
                                                                <span>
                                                                    <IconButton size="small" color="primary" onClick={() => handleRecordClick(o)} disabled={o.orderStatus === 'Ordered'}><PaymentsIcon fontSize="small" /></IconButton>
                                                                </span>
                                                            </Tooltip>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </Box>
                                    <Box>
                                        <Typography variant="subtitle2" color="primary" sx={{ mb: 1 }}>
                                            Collection History ({allRecords.filter((r: CollectionRecord) => r.status !== 'Cancelled').length} active records)
                                        </Typography>
                                        <Box sx={{ bgcolor: 'background.paper', borderRadius: 1, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
                                            <CollectionHistoryRow records={allRecords} onEdit={(record) => {
                                                const order = group.orders.find((o: any) => o.orderId === record.orderId);
                                                if (order) handleEditRecord(order, record);
                                            }} />
                                        </Box>
                                    </Box>
                                </AccordionDetails>
                            </Accordion>
                        );
                    })}
                </Box>
            )}

            {/* Form */}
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

            {/* Snackbars */}
            <Snackbar open={!!successMsg} autoHideDuration={4000} onClose={() => setSuccessMsg(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert severity="success" onClose={() => setSuccessMsg(null)} sx={{ width: '100%' }}>{successMsg}</Alert>
            </Snackbar>
            <Snackbar open={!!errorMsg} autoHideDuration={6000} onClose={() => setErrorMsg(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert severity="error" onClose={() => setErrorMsg(null)} sx={{ width: '100%' }}>{errorMsg}</Alert>
            </Snackbar>
        </Box>
    );
};

export default CollectionList;

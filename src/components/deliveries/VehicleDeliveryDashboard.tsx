import { useState, type FC } from 'react';
import {
    Box,
    Typography,
    Chip,
    LinearProgress,
    Alert,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Button,
    IconButton,
    Tooltip,
    Snackbar,
    Avatar,
    Stack,
    Divider,
    Badge,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import StoreIcon from '@mui/icons-material/Store';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import { useQueryClient } from '@tanstack/react-query';
import {
    usePostApiDeliveries,
    usePutApiDeliveriesId,
    useDeleteApiDeliveriesId,
    getGetApiDeliveriesQueryKey,
} from '../../api/generated/deliveries/deliveries';
import {
    getGetApiDeliveryRoutesQueryKey,
    getGetApiDeliveryRoutesByVehicleQueryKey,
} from '../../api/generated/delivery-routes/delivery-routes';
import { getGetApiOrdersQueryKey } from '../../api/generated/orders/orders';
import { getGetApiPoultryOrdersQueryKey } from '../../api/generated/poultry-orders/poultry-orders';
import type { Delivery, ShopOrderWithRelations, DeliveryInput } from '../../api/generated/models';
import DeliveryForm from './DeliveryForm';
import DeleteDelivery from './DeleteDelivery';

// ─── Types ──────────────────────────────────────────────────────────────────

interface ShopDeliveryItem {
    orderId: string;
    orderCode: string;
    shopName: string;
    shopCode: string;
    shopId?: number | null;
    status: string;
    scheduledDeliveryDate?: string | null;
    deliveredAt?: string | null;
    amount?: number | null;
    poultryOrderCode?: string | null;
    driverId?: number | null;
    delivery?: Delivery | null;
    shop?: { id: number; name?: string; location?: string } | null;
}

interface VehicleGroup {
    vehicleId: number;
    registrationNumber: string;
    vehicleType: string;
    make?: string | null;
    model?: string | null;
    totalShops: number;
    deliveredCount: number;
    outForDeliveryCount: number;
    orderedCount: number;
    progress: number;
    shops: ShopDeliveryItem[];
}

interface VehicleDeliveryDashboardProps {
    vehicleGroups: VehicleGroup[];
    orders: ShopOrderWithRelations[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const getStatusColor = (status: string): 'success' | 'warning' | 'info' | 'default' | 'error' => {
    switch (status?.toLowerCase()) {
        case 'delivered': return 'success';
        case 'out for delivery': return 'warning';
        case 'ordered': return 'info';
        case 'cancelled': return 'error';
        default: return 'default';
    }
};

const getProgressColor = (progress: number): 'success' | 'warning' | 'info' => {
    if (progress >= 100) {return 'success';}
    if (progress >= 50) {return 'warning';}
    return 'info';
};

const formatDate = (dateStr?: string | null) => {
    if (!dateStr) {return '—';}
    return new Date(dateStr).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
    });
};

const formatAmount = (amount?: number | null) => {
    if (amount == null) {return '—';}
    return `₹${Number(amount).toLocaleString('en-IN')}`;
};

// ─── Component ───────────────────────────────────────────────────────────────

const VehicleDeliveryDashboard: FC<VehicleDeliveryDashboardProps> = ({ vehicleGroups, orders }) => {
    const queryClient = useQueryClient();

    const [formOpen, setFormOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);
    const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [expanded, setExpanded] = useState<string | false>(
        vehicleGroups[0]?.registrationNumber || false,
    );

    // ── Invalidate all related queries then immediately refetch the dashboard
    const invalidateAll = () => {
        queryClient.invalidateQueries({ queryKey: getGetApiDeliveryRoutesByVehicleQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetApiDeliveriesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetApiOrdersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetApiPoultryOrdersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetApiDeliveryRoutesQueryKey() });
        // Also force-refetch so UI updates immediately even within staleTime window
        queryClient.refetchQueries({ queryKey: getGetApiDeliveryRoutesByVehicleQueryKey() });
        queryClient.refetchQueries({ queryKey: getGetApiOrdersQueryKey() });
    };

    // ── Mutations ────────────────────────────────────────────────────────────
    const createMutation = usePostApiDeliveries({
        mutation: {
            onSuccess: () => {
                invalidateAll();
                setFormOpen(false);
                setSelectedOrderId(null);
                setSuccessMsg('Delivery recorded successfully!');
            },
            onError: (error: any) => {
                setErrorMsg(error?.response?.data?.message || 'Failed to record delivery.');
            },
        },
    });

    const updateMutation = usePutApiDeliveriesId({
        mutation: {
            onSuccess: () => {
                invalidateAll();
                setFormOpen(false);
                setSelectedDelivery(null);
                setSelectedOrderId(null);
                setIsEditing(false);
                setSuccessMsg('Delivery updated successfully!');
            },
            onError: (error: any) => {
                setErrorMsg(error?.response?.data?.message || 'Failed to update delivery.');
            },
        },
    });

    const deleteMutation = useDeleteApiDeliveriesId({
        mutation: {
            onSuccess: () => {
                invalidateAll();
                setDeleteOpen(false);
                setSelectedDelivery(null);
                setSuccessMsg('Delivery record deleted.');
            },
            onError: (error: any) => {
                setErrorMsg(error?.response?.data?.message || 'Failed to delete delivery.');
            },
        },
    });

    // ── Handlers ─────────────────────────────────────────────────────────────
    const handleRecordDelivery = (shop: ShopDeliveryItem) => {
        setSelectedOrderId(shop.orderId);
        setSelectedDelivery(null);
        setIsEditing(false);
        setFormOpen(true);
    };

    const handleEditDelivery = (shop: ShopDeliveryItem) => {
        if (shop.delivery) {
            setSelectedDelivery(shop.delivery as Delivery);
            setSelectedOrderId(shop.orderId);
            setIsEditing(true);
            setFormOpen(true);
        }
    };

    const handleDeleteDelivery = (shop: ShopDeliveryItem) => {
        if (shop.delivery) {
            setSelectedDelivery(shop.delivery as Delivery);
            setDeleteOpen(true);
        }
    };

    const handleFormSubmit = (deliveryData: DeliveryInput) => {
        if (isEditing && selectedDelivery?.id) {
            updateMutation.mutate({ id: selectedDelivery.id, data: deliveryData });
        } else {
            createMutation.mutate({
                data: { ...deliveryData, orderId: selectedOrderId || deliveryData.orderId },
            });
        }
    };

    const handleConfirmDelete = () => {
        if (selectedDelivery?.id) {
            deleteMutation.mutate({ id: selectedDelivery.id });
        }
    };

    const isSubmitting = createMutation.isPending || updateMutation.isPending;

    // Only show the order(s) relevant to the form
    const ordersForForm = orders.filter(
        o => !selectedOrderId || o.orderID === selectedOrderId || o.delivery?.id === selectedDelivery?.id,
    );

    // ── Empty state ──────────────────────────────────────────────────────────
    if (vehicleGroups.length === 0) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: 300,
                    gap: 2,
                    p: 4,
                    bgcolor: 'background.paper',
                    borderRadius: 2,
                    border: '1px dashed',
                    borderColor: 'divider',
                }}
            >
                <LocalShippingIcon sx={{ fontSize: 64, color: 'text.disabled' }} />
                <Typography variant='h6' color='text.secondary'>
                    No active deliveries
                </Typography>
                <Typography variant='body2' color='text.disabled' textAlign='center'>
                    Assign shop orders to a delivery route first — they'll appear here grouped by vehicle.
                </Typography>
            </Box>
        );
    }

    // ── Computed summary totals ───────────────────────────────────────────────
    const totalVehicles = vehicleGroups.length;
    const totalShops = vehicleGroups.reduce((a, v) => a + v.totalShops, 0);
    const totalDelivered = vehicleGroups.reduce((a, v) => a + v.deliveredCount, 0);
    const totalPending = vehicleGroups.reduce((a, v) => a + v.outForDeliveryCount + v.orderedCount, 0);

    const summaryCards = [
        { label: 'Vehicles on Route', value: totalVehicles, icon: <DirectionsCarIcon />, color: '#6366f1' },
        { label: 'Total Shops', value: totalShops, icon: <StoreIcon />, color: '#0ea5e9' },
        { label: 'Delivered', value: totalDelivered, icon: <CheckCircleIcon />, color: '#22c55e' },
        { label: 'Pending', value: totalPending, icon: <PendingIcon />, color: '#f59e0b' },
    ];

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>

            {/* ── Summary cards ─────────────────────────────────────────── */}
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                    gap: 2,
                    mb: 1,
                }}
            >
                {summaryCards.map(card => (
                    <Paper
                        key={card.label}
                        elevation={0}
                        sx={{
                            p: 2,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2,
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 2,
                        }}
                    >
                        <Avatar sx={{ bgcolor: card.color + '20', color: card.color, width: 44, height: 44 }}>
                            {card.icon}
                        </Avatar>
                        <Box>
                            <Typography variant='h5' fontWeight={700} lineHeight={1.2}>
                                {card.value}
                            </Typography>
                            <Typography variant='caption' color='text.secondary'>
                                {card.label}
                            </Typography>
                        </Box>
                    </Paper>
                ))}
            </Box>

            {/* ── Vehicle accordions ────────────────────────────────────── */}
            {vehicleGroups.map(vehicle => {
                const isComplete = vehicle.progress === 100;
                return (
                    <Accordion
                        key={vehicle.vehicleId}
                        expanded={expanded === vehicle.registrationNumber}
                        onChange={(_, open) =>
                            setExpanded(open ? vehicle.registrationNumber : false)
                        }
                        elevation={0}
                        sx={{
                            border: '1px solid',
                            borderColor: isComplete ? 'success.main' : 'divider',
                            borderRadius: '12px !important',
                            '&:before': { display: 'none' },
                            overflow: 'hidden',
                        }}
                    >
                        {/* ── Accordion header ──────────────────────────── */}
                        <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}
                            sx={{
                                bgcolor: isComplete ? 'success.main' + '14' : 'background.paper',
                                px: 3,
                                py: 1,
                                '& .MuiAccordionSummary-content': {
                                    alignItems: 'center',
                                    gap: 2,
                                    flexWrap: 'wrap',
                                },
                            }}
                        >
                            {/* Vehicle icon */}
                            <Avatar
                                sx={{
                                    bgcolor: isComplete ? 'success.main' : 'primary.main',
                                    width: 44,
                                    height: 44,
                                }}
                            >
                                <LocalShippingIcon />
                            </Avatar>

                            {/* Vehicle name + type */}
                            <Box sx={{ flex: 1, minWidth: 160 }}>
                                <Typography variant='h6' fontWeight={700} lineHeight={1.3}>
                                    {vehicle.registrationNumber}
                                </Typography>
                                <Typography
                                    variant='caption'
                                    color='text.secondary'
                                    sx={{ textTransform: 'capitalize' }}
                                >
                                    {vehicle.vehicleType}
                                    {vehicle.make ? ` · ${vehicle.make}` : ''}
                                    {vehicle.model ? ` ${vehicle.model}` : ''}
                                </Typography>
                            </Box>

                            {/* Progress bar */}
                            <Box sx={{ minWidth: 160, flex: 1 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                    <Typography variant='caption' color='text.secondary'>
                                        Delivery Progress
                                    </Typography>
                                    <Typography variant='caption' fontWeight={600}>
                                        {vehicle.progress}%
                                    </Typography>
                                </Box>
                                <LinearProgress
                                    variant='determinate'
                                    value={vehicle.progress}
                                    color={getProgressColor(vehicle.progress)}
                                    sx={{ height: 6, borderRadius: 3 }}
                                />
                            </Box>

                            {/* Status chips */}
                            <Stack direction='row' spacing={1} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                                <Badge badgeContent={vehicle.totalShops} color='default'>
                                    <Chip
                                        icon={<StoreIcon sx={{ fontSize: '0.9rem' }} />}
                                        label='shops'
                                        size='small'
                                        variant='outlined'
                                    />
                                </Badge>
                                {vehicle.deliveredCount > 0 && (
                                    <Chip
                                        label={`${vehicle.deliveredCount} delivered`}
                                        size='small'
                                        color='success'
                                    />
                                )}
                                {vehicle.outForDeliveryCount > 0 && (
                                    <Chip
                                        label={`${vehicle.outForDeliveryCount} in-route`}
                                        size='small'
                                        color='warning'
                                    />
                                )}
                                {vehicle.orderedCount > 0 && (
                                    <Chip
                                        label={`${vehicle.orderedCount} pending`}
                                        size='small'
                                        color='info'
                                    />
                                )}
                            </Stack>
                        </AccordionSummary>

                        {/* ── Shop table ────────────────────────────────── */}
                        <AccordionDetails sx={{ p: 0 }}>
                            <Divider />
                            <TableContainer>
                                <Table size='small'>
                                    <TableHead>
                                        <TableRow sx={{ bgcolor: 'action.hover' }}>
                                            <TableCell sx={{ fontWeight: 700, pl: 3, width: 40 }}>#</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Shop</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Order Code</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Scheduled</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Delivered At</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Amount</TableCell>
                                            <TableCell sx={{ fontWeight: 700, pr: 3 }} align='right'>
                                                Actions
                                            </TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {vehicle.shops.map((shop, index) => (
                                            <TableRow
                                                key={shop.orderId}
                                                sx={{
                                                    '&:last-child td': { border: 0 },
                                                    bgcolor: shop.status === 'Delivered'
                                                        ? 'success.main' + '08'
                                                        : 'inherit',
                                                    transition: 'background 0.2s',
                                                    '&:hover': { bgcolor: 'action.hover' },
                                                }}
                                            >
                                                {/* # */}
                                                <TableCell sx={{ pl: 3, color: 'text.disabled', fontWeight: 600 }}>
                                                    {index + 1}
                                                </TableCell>

                                                {/* Shop */}
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Avatar
                                                            sx={{
                                                                width: 28, height: 28, fontSize: '0.7rem',
                                                                bgcolor: 'primary.main' + '20',
                                                                color: 'primary.main',
                                                            }}
                                                        >
                                                            <StoreIcon sx={{ fontSize: '0.9rem' }} />
                                                        </Avatar>
                                                        <Box>
                                                            <Typography variant='body2' fontWeight={600}>
                                                                {shop.shopName}
                                                            </Typography>
                                                            <Typography variant='caption' color='text.secondary'>
                                                                {shop.shopCode}
                                                            </Typography>
                                                        </Box>
                                                    </Box>
                                                </TableCell>

                                                {/* Order code */}
                                                <TableCell>
                                                    <Typography variant='body2' fontFamily='monospace'>
                                                        {shop.orderCode}
                                                    </Typography>
                                                </TableCell>

                                                {/* Status */}
                                                <TableCell>
                                                    <Chip
                                                        label={shop.status}
                                                        size='small'
                                                        color={getStatusColor(shop.status)}
                                                        sx={{ fontWeight: 600 }}
                                                    />
                                                </TableCell>

                                                {/* Scheduled date */}
                                                <TableCell>
                                                    <Typography variant='body2' color='text.secondary'>
                                                        {formatDate(shop.scheduledDeliveryDate)}
                                                    </Typography>
                                                </TableCell>

                                                {/* Delivered at */}
                                                <TableCell>
                                                    <Typography
                                                        variant='body2'
                                                        color={shop.deliveredAt ? 'success.main' : 'text.disabled'}
                                                        fontWeight={shop.deliveredAt ? 600 : 400}
                                                    >
                                                        {formatDate(shop.deliveredAt)}
                                                    </Typography>
                                                </TableCell>

                                                {/* Amount */}
                                                <TableCell>
                                                    <Typography
                                                        variant='body2'
                                                        fontWeight={shop.amount ? 600 : 400}
                                                        color={shop.amount ? 'text.primary' : 'text.disabled'}
                                                    >
                                                        {formatAmount(shop.amount)}
                                                    </Typography>
                                                </TableCell>

                                                {/* Actions */}
                                                <TableCell align='right' sx={{ pr: 2 }}>
                                                    {shop.delivery ? (
                                                        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                                                            <Tooltip title='Edit Delivery Record'>
                                                                <IconButton
                                                                    size='small'
                                                                    color='primary'
                                                                    onClick={() => handleEditDelivery(shop)}
                                                                >
                                                                    <EditIcon fontSize='small' />
                                                                </IconButton>
                                                            </Tooltip>
                                                            <Tooltip title='Delete Delivery Record'>
                                                                <IconButton
                                                                    size='small'
                                                                    color='error'
                                                                    onClick={() => handleDeleteDelivery(shop)}
                                                                >
                                                                    <DeleteOutlineIcon fontSize='small' />
                                                                </IconButton>
                                                            </Tooltip>
                                                        </Box>
                                                    ) : (
                                                        <Tooltip title='Record Delivery'>
                                                            <Button
                                                                size='small'
                                                                variant='contained'
                                                                color='primary'
                                                                startIcon={<AddCircleOutlineIcon />}
                                                                onClick={() => handleRecordDelivery(shop)}
                                                                disabled={isSubmitting}
                                                                sx={{ whiteSpace: 'nowrap', textTransform: 'none' }}
                                                            >
                                                                Record
                                                            </Button>
                                                        </Tooltip>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </AccordionDetails>
                    </Accordion>
                );
            })}

            {/* ── Delivery Form Dialog ──────────────────────────────────── */}
            <DeliveryForm
                open={formOpen}
                delivery={isEditing ? selectedDelivery : null}
                orders={ordersForForm}
                onClose={() => {
                    setFormOpen(false);
                    setSelectedDelivery(null);
                    setSelectedOrderId(null);
                    setIsEditing(false);
                }}
                onSubmit={handleFormSubmit}
                isSubmitting={isSubmitting}
                preselectedOrderId={selectedOrderId || undefined}
            />

            {/* ── Delete Confirmation ───────────────────────────────────── */}
            <DeleteDelivery
                open={deleteOpen}
                delivery={selectedDelivery}
                orderCode={
                    vehicleGroups
                        .flatMap(v => v.shops)
                        .find(s => s.delivery?.id === selectedDelivery?.id)?.orderCode
                }
                onClose={() => {
                    setDeleteOpen(false);
                    setSelectedDelivery(null);
                }}
                onConfirm={handleConfirmDelete}
                isDeleting={deleteMutation.isPending}
            />

            {/* ── Snackbars ──────────────────────────────────────────────── */}
            <Snackbar
                open={!!successMsg}
                autoHideDuration={4000}
                onClose={() => setSuccessMsg(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity='success' onClose={() => setSuccessMsg(null)} sx={{ width: '100%' }}>
                    {successMsg}
                </Alert>
            </Snackbar>

            <Snackbar
                open={!!errorMsg}
                autoHideDuration={6000}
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

export default VehicleDeliveryDashboard;

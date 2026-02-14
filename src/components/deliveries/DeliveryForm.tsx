import { useState, type FC, useEffect, useMemo } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Box,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Typography,
    Paper,
    Divider,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useQueryClient } from '@tanstack/react-query';
import {
    useGetApiOrders,
    getGetApiOrdersQueryKey,
} from '../../api/generated/orders/orders';
import {
    usePutApiDeliveriesId,
    usePostApiDeliveries,
    getGetApiDeliveriesQueryKey,
} from '../../api/generated/deliveries/deliveries';
import { getGetApiPoultryOrdersQueryKey } from '../../api/generated/poultry-orders/poultry-orders';
import { useGetApiHenTypes } from '../../api/generated/hen-types/hen-types';
import type { DeliveryDataHenDeliveriesItem, DeliveryInput } from '../../api/generated/models';

interface DeliveryFormProps {
    open: boolean;
    onClose: () => void;
    deliveryId?: string | null;
    initialOrderId?: string;
}

const DeliveryForm: FC<DeliveryFormProps> = ({ open, onClose, deliveryId, initialOrderId }) => {
    const queryClient = useQueryClient();
    const { data: ordersData } = useGetApiOrders();
    const { data: henTypesData } = useGetApiHenTypes();
    const henTypeCodes = henTypesData?.data?.map(h => h.code || '') || [];

    const availableOrders = useMemo(() => {
        if (!ordersData?.data) return [];
        return ordersData.data.filter(order => {
            // Include if this is the order currently being edited
            if (deliveryId && order.delivery?.id === deliveryId) {
                return true;
            }
            // Include if it has no delivery data (not delivered yet)
            return !order.delivery;
        });
    }, [ordersData, deliveryId]);

    // Mutations for Deliveries
    const { mutate: updateDelivery, isPending: isUpdating } = usePutApiDeliveriesId();
    const { mutate: createDelivery, isPending: isCreating } = usePostApiDeliveries();

    const isSubmitting = isUpdating || isCreating;

    const [orderID, setOrderID] = useState<string>('');
    const [deliveryEntries, setDeliveryEntries] = useState<DeliveryDataHenDeliveriesItem[]>([]);
    const [financials, setFinancials] = useState({
        amountReceived: '',
        paymentMethod: 'cash',
        deliveryDate: new Date().toISOString(),
        status: 'Ordered',
    });

    // Reset when modal opens/closes or deliveryId changes
    useEffect(() => {
        if (!open) {
            setOrderID('');
            setDeliveryEntries(henTypeCodes.map(type => ({ henType: type, quantity: 0, totalWeightKg: 0 })));
            setFinancials({ amountReceived: '', paymentMethod: 'cash', deliveryDate: new Date().toISOString(), status: 'Ordered' });
        } else {
            // If creating new/editing, existing logic
            if (initialOrderId) {
                setOrderID(initialOrderId);
            }
            // Initialize entries if empty and we have codes
            if (deliveryEntries.length === 0 && henTypeCodes.length > 0) {
                setDeliveryEntries(henTypeCodes.map(type => ({ henType: type, quantity: 0, totalWeightKg: 0 })));
            }
        }
    }, [open, initialOrderId, henTypesData]); // Depend on henTypesData (or rather generated codes)

    // Populate form data based on editing mode
    useEffect(() => {
        if (open && deliveryId && ordersData?.data) {
            // Find order that contains this delivery
            // We use ordersData because we need to find which Order this delivery belongs to (for display or reference)
            // However, strictly speaking, if deliveryId is passed, we should have the data.
            // But let's look it up in ordersData since we have it.
            const order = ordersData.data.find(o => o.delivery?.id === deliveryId);

            if (order && order.delivery && henTypeCodes.length > 0) {
                // Populate fields
                const existingDeliveries = order.delivery.henDeliveries || [];
                const mergedEntries = henTypeCodes.map(type => {
                    const existing = existingDeliveries.find(d => d.henType === type);
                    return existing
                        ? { ...existing, quantity: existing.quantity || 0, totalWeightKg: existing.totalWeightKg || 0 }
                        : { henType: type, quantity: 0, totalWeightKg: 0 };
                });
                // Add any non-standard types
                existingDeliveries.forEach(d => {
                    if (d.henType && !henTypeCodes.includes(d.henType)) {
                        mergedEntries.push({ ...d, quantity: d.quantity || 0, totalWeightKg: d.totalWeightKg || 0 });
                    }
                });

                setDeliveryEntries(mergedEntries);
                setFinancials({
                    amountReceived: order.delivery.amountReceived?.toString() || '',
                    paymentMethod: order.delivery.paymentMethod || 'cash',
                    deliveryDate: order.delivery.deliveryDate || new Date().toISOString(),
                    status: order.delivery.status || 'Ordered',
                });
                setOrderID(order.orderID || '');
            }
        } else if (open && !deliveryId && initialOrderId) {
            // New Delivery mode but we might want to pre-fill?
            setOrderID(initialOrderId);
        } else if (open && !deliveryId && deliveryEntries.length === 0 && henTypeCodes.length > 0) {
            // New delivery, default entries
            setDeliveryEntries(henTypeCodes.map(type => ({ henType: type, quantity: 0, totalWeightKg: 0 })));
        }
    }, [open, deliveryId, ordersData, initialOrderId, henTypesData]);

    const handleEntryChange = (index: number, field: keyof DeliveryDataHenDeliveriesItem, value: string | number) => {
        setDeliveryEntries(prev => {
            const newEntries = [...prev];
            newEntries[index] = { ...newEntries[index], [field]: value };
            return newEntries;
        });
    };

    const handleSubmit = () => {
        if (!orderID && !deliveryId) {
            alert('Please select an Order');
            return;
        }

        const validDeliveries = deliveryEntries.filter(d => (d.quantity || 0) > 0);

        if (validDeliveries.length === 0) {
            alert('Please enter quantity for at least one hen type');
            return;
        }

        const payload: DeliveryInput = {
            henDeliveries: validDeliveries,
            amountReceived: Number(financials.amountReceived),
            paymentMethod: financials.paymentMethod,
            deliveryDate: financials.deliveryDate,
            status: financials.status,
            orderId: orderID, // Include orderId, backend should handle if it updates or just ignores
        };

        const onSuccess = () => {
            queryClient.invalidateQueries({ queryKey: getGetApiOrdersQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetApiDeliveriesQueryKey() }); // Also invalidate deliveries
            queryClient.invalidateQueries({ queryKey: getGetApiPoultryOrdersQueryKey() });
            onClose();
        };
        const onError = (error: { message?: string }) => {
            alert('Failed to save delivery: ' + (error.message || 'Unknown error'));
        };

        if (deliveryId) {
            // Edit existing
            updateDelivery({
                id: deliveryId,
                data: payload,
            }, { onSuccess, onError });
        } else {
            // Create new
            createDelivery({
                data: payload,
            }, { onSuccess, onError });
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
            <DialogTitle>{deliveryId ? 'Edit Delivery Details' : 'Add Delivery Details'}</DialogTitle>

            <DialogContent sx={{ pt: 2 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                        <FormControl fullWidth required disabled={!!deliveryId}>
                            <InputLabel>Order ID</InputLabel>
                            <Select
                                value={orderID}
                                label='Order ID'
                                onChange={(e) => setOrderID(e.target.value)}
                            >
                                {availableOrders.map((order) => (
                                    <MenuItem key={order.orderID || Math.random()} value={order.orderID || ''}>
                                        {order.shopName} - {order.orderCode}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl fullWidth required>
                            <InputLabel>Status</InputLabel>
                            <Select
                                value={financials.status}
                                label='Status'
                                onChange={(e) => setFinancials(prev => ({ ...prev, status: e.target.value }))}
                            >
                                <MenuItem value='Ordered'>Ordered</MenuItem>
                                <MenuItem value='Out For Delivery'>Out For Delivery</MenuItem>
                                <MenuItem value='Delivered'>Delivered</MenuItem>
                                <MenuItem value='Cancelled'>Cancelled</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>

                    <Divider textAlign='left'>Hen Deliveries</Divider>

                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2 }}>
                        {deliveryEntries.map((entry, index) => (
                            <Paper key={entry.henType} variant='outlined' sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                                <Typography variant='subtitle2' textTransform='capitalize' fontWeight='bold'>
                                    {entry.henType?.replace('_', ' ')}
                                </Typography>
                                <TextField
                                    label='Quantity'
                                    type='number'
                                    size='small'
                                    value={entry.quantity}
                                    onChange={(e) => handleEntryChange(index, 'quantity', Number(e.target.value))}
                                    inputProps={{ min: 0 }}
                                />
                                <TextField
                                    label='Weight (kg)'
                                    type='number'
                                    size='small'
                                    value={entry.totalWeightKg}
                                    onChange={(e) => handleEntryChange(index, 'totalWeightKg', Number(e.target.value))}
                                    inputProps={{ min: 0, step: 0.1 }}
                                />
                            </Paper>
                        ))}
                    </Box>

                    <Divider textAlign='left'>Financials</Divider>

                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <TextField
                            label='Amount Received'
                            type='number'
                            value={financials.amountReceived}
                            onChange={(e) => setFinancials(prev => ({ ...prev, amountReceived: e.target.value }))}
                            inputProps={{ min: 0, step: 0.01 }}
                            fullWidth
                            required
                            InputProps={{
                                startAdornment: '₹',
                            }}
                        />

                        <FormControl fullWidth required>
                            <InputLabel>Payment Method</InputLabel>
                            <Select
                                value={financials.paymentMethod}
                                label='Payment Method'
                                onChange={(e) => setFinancials(prev => ({ ...prev, paymentMethod: e.target.value }))}
                            >
                                <MenuItem value='cash'>Cash</MenuItem>
                                <MenuItem value='bank-transfer'>Bank Transfer</MenuItem>
                                <MenuItem value='upi'>UPI</MenuItem>
                                <MenuItem value='credit'>Credit</MenuItem>
                            </Select>
                        </FormControl>

                        <DatePicker
                            label='Delivery Date'
                            value={new Date(financials.deliveryDate)}
                            onChange={(date) => setFinancials(prev => ({ ...prev, deliveryDate: date?.toISOString() || new Date().toISOString() }))}
                            slotProps={{
                                textField: {
                                    fullWidth: true,
                                },
                            }}
                        />
                    </Box>
                </Box >
            </DialogContent >

            <DialogActions sx={{ p: 2 }}>
                <Button onClick={onClose} variant='outlined'>
                    Cancel
                </Button>
                <Button
                    onClick={handleSubmit}
                    variant='contained'
                    color='success'
                    disabled={isSubmitting || (!orderID && !deliveryId)}
                >
                    {isSubmitting ? 'Saving...' : 'Save Delivery'}
                </Button>
            </DialogActions>
        </Dialog >
    );
};

export default DeliveryForm;

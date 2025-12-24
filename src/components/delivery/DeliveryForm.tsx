import { useState, type FC, useEffect } from 'react';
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
    usePutApiOrdersId,
    getGetApiOrdersQueryKey,
} from '../../api/generated/orders/orders';
import type { DeliveryDataHenDeliveriesItem } from '../../api/generated/models';

interface DeliveryFormProps {
    open: boolean;
    onClose: () => void;
}

const HEN_TYPES = ['boiler', 'layer', 'country_hen', 'lingapuram'];

const DeliveryForm: FC<DeliveryFormProps> = ({ open, onClose }) => {
    const queryClient = useQueryClient();
    const { data: ordersData } = useGetApiOrders();
    const { mutate: updateOrder, isPending: isSubmitting } = usePutApiOrdersId();

    const [orderID, setOrderID] = useState<string>('');
    const [deliveryEntries, setDeliveryEntries] = useState<DeliveryDataHenDeliveriesItem[]>(
        HEN_TYPES.map(type => ({ henType: type, quantity: 0, totalWeightKg: 0 }))
    );
    const [financials, setFinancials] = useState({
        amountReceived: '',
        paymentMethod: 'cash',
        deliveryDate: new Date().toISOString(),
    });

    // Reset when modal opens/closes
    useEffect(() => {
        if (!open) {
            setOrderID('');
            setDeliveryEntries(HEN_TYPES.map(type => ({ henType: type, quantity: 0, totalWeightKg: 0 })));
            setFinancials({ amountReceived: '', paymentMethod: 'cash', deliveryDate: new Date().toISOString() });
        }
    }, [open]);

    // Populate form when Order ID is selected
    useEffect(() => {
        if (orderID && ordersData?.data) {
            const order = ordersData.data.find(o => o.orderID === orderID);
            if (order && order.deliveryData) {
                // Merge existing deliveries with default types
                const existingDeliveries = order.deliveryData.henDeliveries || [];
                const mergedEntries = HEN_TYPES.map(type => {
                    const existing = existingDeliveries.find(d => d.henType === type);
                    return existing
                        ? { ...existing, quantity: existing.quantity || 0, totalWeightKg: existing.totalWeightKg || 0 }
                        : { henType: type, quantity: 0, totalWeightKg: 0 };
                });
                // Add any non-standard types that might exist
                existingDeliveries.forEach(d => {
                    if (d.henType && !HEN_TYPES.includes(d.henType)) {
                        mergedEntries.push({ ...d, quantity: d.quantity || 0, totalWeightKg: d.totalWeightKg || 0 });
                    }
                });

                setDeliveryEntries(mergedEntries);
                setFinancials({
                    amountReceived: order.deliveryData.amountReceived?.toString() || '',
                    paymentMethod: order.deliveryData.paymentMethod || 'cash',
                    deliveryDate: order.deliveryData.deliveryDate || new Date().toISOString(),
                });
            } else {
                // Reset if no delivery data exists for this order
                setDeliveryEntries(HEN_TYPES.map(type => ({ henType: type, quantity: 0, totalWeightKg: 0 })));
                setFinancials({ amountReceived: '', paymentMethod: 'cash', deliveryDate: new Date().toISOString() });
            }
        }
    }, [orderID, ordersData]);

    const handleEntryChange = (index: number, field: keyof DeliveryDataHenDeliveriesItem, value: any) => {
        setDeliveryEntries(prev => {
            const newEntries = [...prev];
            newEntries[index] = { ...newEntries[index], [field]: value };
            return newEntries;
        });
    };

    const handleSubmit = () => {
        if (!orderID) {
            alert('Please select an Order');
            return;
        }

        const validDeliveries = deliveryEntries.filter(d => (d.quantity || 0) > 0);

        if (validDeliveries.length === 0) {
            alert('Please enter quantity for at least one hen type');
            return;
        }

        updateOrder(
            {
                id: orderID,
                data: {
                    deliveryData: {
                        henDeliveries: validDeliveries,
                        amountReceived: Number(financials.amountReceived),
                        paymentMethod: financials.paymentMethod,
                        deliveryDate: financials.deliveryDate,
                    },
                    status: 'delivered' // Auto-update status
                }
            },
            {
                onSuccess: () => {
                    queryClient.invalidateQueries({ queryKey: getGetApiOrdersQueryKey() });
                    onClose();
                },
                onError: (error) => {
                    alert('Failed to save delivery: ' + (error as Error).message);
                }
            }
        );
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
            <DialogTitle>Update Delivery Details</DialogTitle>

            <DialogContent sx={{ pt: 2 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
                    <FormControl fullWidth required>
                        <InputLabel>Order ID</InputLabel>
                        <Select
                            value={orderID}
                            label="Order ID"
                            onChange={(e) => setOrderID(e.target.value)}
                        >
                            {ordersData?.data?.map((order) => (
                                <MenuItem key={order.orderID || Math.random()} value={order.orderID || ''}>
                                    {order.orderID} - {order.shopName} {order.status === 'delivered' ? '(Delivered)' : ''}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <Divider textAlign="left">Hen Deliveries</Divider>

                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2 }}>
                        {deliveryEntries.map((entry, index) => (
                            <Paper key={entry.henType} variant="outlined" sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                                <Typography variant="subtitle2" textTransform="capitalize" fontWeight="bold">
                                    {entry.henType?.replace('_', ' ')}
                                </Typography>
                                <TextField
                                    label="Quantity"
                                    type="number"
                                    size="small"
                                    value={entry.quantity}
                                    onChange={(e) => handleEntryChange(index, 'quantity', Number(e.target.value))}
                                    inputProps={{ min: 0 }}
                                />
                                <TextField
                                    label="Weight (kg)"
                                    type="number"
                                    size="small"
                                    value={entry.totalWeightKg}
                                    onChange={(e) => handleEntryChange(index, 'totalWeightKg', Number(e.target.value))}
                                    inputProps={{ min: 0, step: 0.1 }}
                                />
                            </Paper>
                        ))}
                    </Box>

                    <Divider textAlign="left">Financials</Divider>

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
                </Box>
            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
                <Button onClick={onClose} variant='outlined'>
                    Cancel
                </Button>
                <Button
                    onClick={handleSubmit}
                    variant='contained'
                    color='success'
                    disabled={isSubmitting || !orderID}
                >
                    {isSubmitting ? 'Saving...' : 'Save Delivery'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default DeliveryForm;

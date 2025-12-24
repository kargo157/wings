import { useState, type FC } from 'react';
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
    CircularProgress,
    Alert,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useGetApiOrders } from '../../api/generated/orders/orders';
import { usePostApiOrdersIdDelivery } from '../../api/generated/deliveries/deliveries';
import type { HenDeliveryInput, HenDeliveryInputPaymentMethod } from '../../api/generated/models';

interface DeliveryFormProps {
    open: boolean;
    onClose: () => void;
    // Removed onSubmit as we handle it internally with mutation
}

const defaultFormState: HenDeliveryInput = {
    henType: 'boiler',
    quantity: 0,
    totalWeightKg: 0,
    amountReceived: 0,
    paymentMethod: 'Cash',
    deliveryDate: new Date().toISOString(),
};

const DeliveryForm: FC<DeliveryFormProps> = ({ open, onClose }) => {
    const { data: ordersData, isLoading: ordersLoading } = useGetApiOrders();
    const { mutate: addDelivery, isPending: isSubmitting } = usePostApiOrdersIdDelivery();

    const [orderId, setOrderId] = useState<string>('');
    const [formData, setFormData] = useState<HenDeliveryInput>(defaultFormState);

    const handleSubmit = () => {
        if (!orderId) {
            alert('Please select an Order');
            return;
        }
        if (!formData.henType) {
            alert('Please select a Hen Type');
            return;
        }

        addDelivery(
            { id: orderId, data: formData },
            {
                onSuccess: () => {
                    onClose();
                    setFormData(defaultFormState);
                    setOrderId('');
                },
                onError: (error) => {
                    alert('Failed to add delivery' + (error as Error).message);
                }
            }
        );
    };

    const handleChange = (field: keyof HenDeliveryInput, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
            <DialogTitle>Add New Delivery</DialogTitle>

            <DialogContent sx={{ pt: 2 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
                    {/* Order Selection */}
                    <FormControl fullWidth required>
                        <InputLabel>Order ID</InputLabel>
                        <Select
                            value={orderId}
                            label="Order ID"
                            onChange={(e) => setOrderId(e.target.value)}
                        >
                            {ordersData?.data?.filter(o => o.orderId).map((order) => (
                                <MenuItem key={order.orderId} value={order.orderId || ''}>
                                    {order.orderId} - {order.shopName}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    {/* Hen Type */}
                    <FormControl fullWidth required>
                        <InputLabel>Hen Type</InputLabel>
                        <Select
                            value={formData.henType || 'boiler'}
                            label="Hen Type"
                            onChange={(e) => handleChange('henType', e.target.value)}
                        >
                            <MenuItem value="boiler">Boiler</MenuItem>
                            <MenuItem value="layer">Layer</MenuItem>
                            <MenuItem value="country_hen">Country Hen</MenuItem>
                            <MenuItem value="lingapuram">Lingapuram</MenuItem>
                        </Select>
                    </FormControl>

                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <TextField
                            label='Count (Qty)'
                            type='number'
                            value={formData.quantity}
                            onChange={(e) => handleChange('quantity', Number(e.target.value))}
                            inputProps={{ min: 0 }}
                            fullWidth
                        />
                        <TextField
                            label='Total Weight (kg)'
                            type='number'
                            value={formData.totalWeightKg}
                            onChange={(e) => handleChange('totalWeightKg', Number(e.target.value))}
                            inputProps={{ min: 0, step: 0.1 }}
                            fullWidth
                        />
                    </Box>

                    {/* Financials */}
                    <TextField
                        label='Amount Received'
                        type='number'
                        value={formData.amountReceived}
                        onChange={(e) => handleChange('amountReceived', Number(e.target.value))}
                        inputProps={{ min: 0, step: 0.01 }}
                        fullWidth
                        slotProps={{
                            input: {
                                startAdornment: '₹',
                            },
                        }}
                    />

                    <FormControl fullWidth>
                        <InputLabel>Payment Method</InputLabel>
                        <Select
                            value={formData.paymentMethod || 'Cash'}
                            label='Payment Method'
                            onChange={(e) => handleChange('paymentMethod', e.target.value as HenDeliveryInputPaymentMethod)}
                        >
                            <MenuItem value='Cash'>Cash</MenuItem>
                            <MenuItem value='Bank Transfer'>Bank Transfer</MenuItem>
                            <MenuItem value='Online'>Online</MenuItem>
                            <MenuItem value='Credit/Pending'>Credit/Pending</MenuItem>
                        </Select>
                    </FormControl>

                    <DatePicker
                        label='Delivery Date'
                        value={new Date(formData.deliveryDate || new Date())}
                        onChange={(date) => handleChange('deliveryDate', date?.toISOString() || new Date().toISOString())}
                        slotProps={{
                            textField: {
                                fullWidth: true,
                            },
                        }}
                    />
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
                    disabled={isSubmitting || !orderId}
                >
                    {isSubmitting ? 'Adding...' : 'Add Delivery'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default DeliveryForm;

import { useEffect, useState, type FC } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Box,
    CircularProgress,
} from '@mui/material';
import type { DeliveryLineItem, DeliveryLineItemInput } from '../../api/generated/models';
import { DeliveryLineItemStatus } from '../../api/generated/models';
import { useGetApiDeliveries } from '../../api/generated/deliveries/deliveries';
import { useGetApiOrders } from '../../api/generated/orders/orders';

interface DeliveryLineItemFormProps {
    open: boolean;
    lineItem: DeliveryLineItem | null;
    onClose: () => void;
    onSubmit: (lineItem: DeliveryLineItemInput) => void;
    isSubmitting?: boolean;
}

const initialFormState: DeliveryLineItemInput = {
    deliveryId: '',
    shopOrderId: '',
    stopSequence: 1,
    plannedHenCount: 0,
    plannedWeight: 0,
    actualHenCount: undefined,
    actualWeight: undefined,
    status: DeliveryLineItemStatus.Pending,
};

const statusOptions = [
    { value: DeliveryLineItemStatus.Pending, label: 'Pending' },
    { value: DeliveryLineItemStatus.In_Transit, label: 'In Transit' },
    { value: DeliveryLineItemStatus.Delivered, label: 'Delivered' },
    { value: DeliveryLineItemStatus.Returned, label: 'Returned' },
];

const DeliveryLineItemForm: FC<DeliveryLineItemFormProps> = ({
    open,
    lineItem,
    onClose,
    onSubmit,
    isSubmitting = false,
}) => {
    const [formData, setFormData] = useState(initialFormState);
    const isEditMode = Boolean(lineItem);

    // Fetch deliveries and orders for dropdowns
    const { data: deliveriesData, isLoading: isLoadingDeliveries } = useGetApiDeliveries();
    const { data: ordersData, isLoading: isLoadingOrders } = useGetApiOrders();

    const deliveries = deliveriesData?.data || [];
    const orders = ordersData?.data || [];

    useEffect(() => {
        if (lineItem) {
            setFormData({
                deliveryId: lineItem.deliveryId || '',
                shopOrderId: lineItem.shopOrderId || '',
                stopSequence: lineItem.stopSequence || 1,
                plannedHenCount: lineItem.plannedHenCount || 0,
                plannedWeight: lineItem.plannedWeight || 0,
                actualHenCount: lineItem.actualHenCount ?? undefined,
                actualWeight: lineItem.actualWeight ?? undefined,
                status: lineItem.status || DeliveryLineItemStatus.Pending,
            });
        } else {
            setFormData(initialFormState);
        }
    }, [lineItem]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement> | { target: { name?: string; value: unknown } }) => {
        const { name, value } = e.target;
        if (name) {
            setFormData((prev) => ({
                ...prev,
                [name]: value,
            }));
        }
    };

    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (name) {
            const numValue = value === '' ? 0 : parseFloat(value);
            setFormData((prev) => ({
                ...prev,
                [name]: numValue,
            }));
        }
    };

    const handleNullableNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (name) {
            const numValue = value === '' ? null : parseFloat(value);
            setFormData((prev) => ({
                ...prev,
                [name]: numValue,
            }));
        }
    };

    const isLoading = isLoadingDeliveries || isLoadingOrders;

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth='md'
            fullWidth
        >
            <form onSubmit={handleSubmit}>
                <DialogTitle>
                    {isEditMode ? 'Edit Delivery Stop' : 'Add New Delivery Stop'}
                </DialogTitle>
                <DialogContent>
                    {isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                            <CircularProgress />
                        </Box>
                    ) : (
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(2, 1fr)',
                                gap: 2,
                                py: 2,
                            }}
                        >
                            <FormControl fullWidth required>
                                <InputLabel id='delivery-label'>Delivery</InputLabel>
                                <Select
                                    labelId='delivery-label'
                                    name='deliveryId'
                                    value={formData.deliveryId || ''}
                                    label='Delivery'
                                    onChange={handleChange}
                                >
                                    <MenuItem value=''>
                                        <em>Select a delivery</em>
                                    </MenuItem>
                                    {deliveries.map((delivery) => (
                                        <MenuItem key={delivery.id} value={delivery.id}>
                                            {delivery.id?.toString().slice(0, 8)}... - {delivery.status}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            <FormControl fullWidth required>
                                <InputLabel id='order-label'>Shop Order</InputLabel>
                                <Select
                                    labelId='order-label'
                                    name='shopOrderId'
                                    value={formData.shopOrderId || ''}
                                    label='Shop Order'
                                    onChange={handleChange}
                                >
                                    <MenuItem value=''>
                                        <em>Select an order</em>
                                    </MenuItem>
                                    {orders.map((order) => (
                                        <MenuItem key={order.orderID} value={order.orderID}>
                                            {order.orderCode} - {order.shopName}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            <TextField
                                required
                                name='stopSequence'
                                label='Stop Sequence'
                                type='number'
                                fullWidth
                                value={formData.stopSequence || ''}
                                onChange={handleNumberChange}
                                inputProps={{ min: 1 }}
                                helperText='Minimum: 1'
                            />

                            <FormControl fullWidth required>
                                <InputLabel id='status-label'>Status</InputLabel>
                                <Select
                                    labelId='status-label'
                                    name='status'
                                    value={formData.status || DeliveryLineItemStatus.Pending}
                                    label='Status'
                                    onChange={handleChange}
                                >
                                    {statusOptions.map((option) => (
                                        <MenuItem key={option.value} value={option.value}>
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            <TextField
                                required
                                name='plannedHenCount'
                                label='Planned Hen Count'
                                type='number'
                                fullWidth
                                value={formData.plannedHenCount || ''}
                                onChange={handleNumberChange}
                                inputProps={{ min: 0 }}
                                helperText='Minimum: 0'
                            />

                            <TextField
                                required
                                name='plannedWeight'
                                label='Planned Weight (kg)'
                                type='number'
                                fullWidth
                                value={formData.plannedWeight || ''}
                                onChange={handleNumberChange}
                                inputProps={{ min: 0, step: 0.01 }}
                                helperText='Minimum: 0 kg'
                            />

                            <TextField
                                name='actualHenCount'
                                label='Actual Hen Count (Optional)'
                                type='number'
                                fullWidth
                                value={formData.actualHenCount || ''}
                                onChange={handleNullableNumberChange}
                                inputProps={{ min: 0 }}
                                helperText='Optional - actual count delivered'
                            />

                            <TextField
                                name='actualWeight'
                                label='Actual Weight (kg) (Optional)'
                                type='number'
                                fullWidth
                                value={formData.actualWeight || ''}
                                onChange={handleNullableNumberChange}
                                inputProps={{ min: 0, step: 0.01 }}
                                helperText='Optional - actual weight delivered'
                            />
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose} disabled={isSubmitting}>Cancel</Button>
                    <Button
                        type='submit'
                        variant='contained'
                        color='primary'
                        disabled={isSubmitting || isLoading}
                    >
                        {isSubmitting ? 'Saving...' : isEditMode ? 'Save Changes' : 'Add Stop'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default DeliveryLineItemForm;

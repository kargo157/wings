import { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Typography,
    Box,
    Stack,
    CircularProgress,
    Alert,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useGetApiShops } from '../../api/generated/shops/shops';
import type { ShopOrderInput, ShopOrderWithRelations, ShopOrderDetailInput, ShopOrderInputStatus } from '../../api/generated/models';

interface ShopOrdersFormProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (order: ShopOrderInput) => void;
    initialData?: ShopOrderWithRelations;
}

const emptyOrderDetail: ShopOrderDetailInput = {
    henType: 'boiler',
    birdCount: undefined,
    weightKg: undefined,
};

// Default initial state
const defaultFormState: ShopOrderInput = {
    orderID: '',
    shopName: '',
    shopCode: '',
    status: 'pending',
    orderDate: new Date().toISOString(),
    scheduledDeliveryDate: '',
    orderDetails: [{ ...emptyOrderDetail }],
    assignedVehicleId: undefined,
};

export default function ShopOrdersForm({ open, onClose, onSubmit, initialData }: ShopOrdersFormProps) {
    const { data: shopsData, isLoading: shopsLoading, isError: shopsError } = useGetApiShops();
    const [formData, setFormData] = useState<ShopOrderInput>(defaultFormState);
    const isEditMode = Boolean(initialData);

    useEffect(() => {
        if (initialData) {
            setFormData({
                orderID: initialData.orderID || '',
                shopName: initialData.shopName || '',
                shopCode: initialData.shopCode || '',
                status: (initialData.status as ShopOrderInputStatus) || 'pending',
                orderDate: initialData.orderDate || new Date().toISOString(),
                scheduledDeliveryDate: initialData.scheduledDeliveryDate || '',
                assignedVehicleId: initialData.assignedVehicleId || undefined,
                orderDetails: initialData.orderDetails?.map(d => ({
                    henType: d.henType || 'boiler',
                    birdCount: d.birdCount ?? undefined,
                    weightKg: d.weightKg ?? undefined
                })) || [{ ...emptyOrderDetail }],
            });
        } else {
            setFormData({
                ...defaultFormState,
                orderDate: new Date().toISOString(),
            });
        }
    }, [initialData, open]);

    const handleShopChange = (shopId: number) => {
        const selectedShop = shopsData?.data?.find((shop) => shop.id === shopId);
        if (selectedShop) {
            setFormData((prev) => ({
                ...prev,
                shopName: selectedShop.name || '',
                shopCode: selectedShop.code || '',
            }));
        }
    };

    const handleOrderDetailChange = (index: number, field: keyof ShopOrderDetailInput, value: string | number | undefined) => {
        setFormData((prev) => {
            const newOrderDetails = [...(prev.orderDetails || [])];
            newOrderDetails[index] = {
                ...newOrderDetails[index],
                [field]: value,
            };
            return { ...prev, orderDetails: newOrderDetails };
        });
    };

    const handleAddOrderDetail = () => {
        setFormData((prev) => ({
            ...prev,
            orderDetails: [...(prev.orderDetails || []), { ...emptyOrderDetail }],
        }));
    };

    const handleRemoveOrderDetail = (index: number) => {
        setFormData((prev) => ({
            ...prev,
            orderDetails: prev.orderDetails?.filter((_, i) => i !== index) || [],
        }));
    };

    const handleSubmit = () => {
        if (!formData.orderID) {
            alert('Please enter an Order ID');
            return;
        }
        if (!formData.shopCode) {
            alert('Please select a shop');
            return;
        }
        // scheduledDeliveryDate might be optional, but strict mode says check metadata.
        // Let's allow empty if spec implies optional (it has ?).
        // But logic usually requires it. We'll enforce it.
        if (!formData.scheduledDeliveryDate) {
            alert('Please select a scheduled delivery date');
            return;
        }
        onSubmit(formData);
    };

    if (shopsLoading && open) {
        return <Dialog open={open} onClose={onClose}><DialogContent><CircularProgress /></DialogContent></Dialog>;
    }

    if (shopsError && open) {
        return <Dialog open={open} onClose={onClose}><DialogContent><Alert severity="error">Error loading shops</Alert></DialogContent></Dialog>
    }

    // Helper to find selected shop ID from shopCode (since ID is not input param)
    const selectedShopId = shopsData?.data?.find(s => s.code === formData.shopCode)?.id || '';

    return (
        <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
            <DialogTitle>{isEditMode ? 'Edit Shop Order' : 'Add Shop Order'}</DialogTitle>
            <DialogContent>
                <Stack spacing={3} sx={{ mt: 1 }}>
                    {isEditMode && (
                        <Alert severity="info">
                            In Edit mode, you can only update the Status, Scheduled Delivery Date, and Assigned Vehicle.
                            Shop details and Order Line Items cannot be modified.
                        </Alert>
                    )}

                    <Box sx={{ display: 'flex', gap: 2 }}>
                        {/* Order ID */}
                        <TextField
                            fullWidth
                            label="Order ID"
                            value={formData.orderID}
                            onChange={(e) => setFormData(prev => ({ ...prev, orderID: e.target.value }))}
                            disabled={isEditMode}
                            required
                        />

                        {/* Status */}
                        <FormControl fullWidth>
                            <InputLabel>Status</InputLabel>
                            <Select
                                value={formData.status || 'pending'}
                                onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value as ShopOrderInputStatus }))}
                                label='Status'
                            >
                                <MenuItem value='pending'>Pending</MenuItem>
                                <MenuItem value='confirmed'>Confirmed</MenuItem>
                                <MenuItem value='preparing'>Preparing</MenuItem>
                                <MenuItem value='delivery_scheduled'>Delivery Scheduled</MenuItem>
                                <MenuItem value='out_for_delivery'>Out for Delivery</MenuItem>
                                <MenuItem value='delivered'>Delivered</MenuItem>
                                <MenuItem value='cancelled'>Cancelled</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>

                    <Box sx={{ display: 'flex', gap: 2 }}>
                        {/* Shop Selection */}
                        <FormControl fullWidth disabled={isEditMode} required>
                            <InputLabel id='shop-select-label'>Shop Name</InputLabel>
                            <Select
                                labelId='shop-select-label'
                                value={selectedShopId}
                                onChange={(e) => handleShopChange(Number(e.target.value))}
                                label='Shop Name'
                            >
                                {shopsData?.data?.map((shop) => (
                                    <MenuItem key={shop.id} value={shop.id}>
                                        {shop.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* Shop Code (Read-only) */}
                        <TextField
                            fullWidth
                            label='Shop Code'
                            value={formData.shopCode}
                            disabled
                        />
                    </Box>

                    {/* Dates */}
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <DatePicker
                            label='Order Date'
                            value={new Date(formData.orderDate || new Date())}
                            onChange={(date) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    orderDate: date?.toISOString() || new Date().toISOString(),
                                }))
                            }
                            disabled={isEditMode}
                            slotProps={{
                                textField: {
                                    fullWidth: true,
                                },
                            }}
                        />

                        <DatePicker
                            label='Scheduled Delivery Date'
                            value={formData.scheduledDeliveryDate ? new Date(formData.scheduledDeliveryDate) : null}
                            onChange={(date) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    scheduledDeliveryDate: date?.toISOString() || '',
                                }))
                            }
                            slotProps={{
                                textField: {
                                    fullWidth: true,
                                    required: true,
                                },
                            }}
                        />
                    </Box>

                    {/* Order Details */}
                    <Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant='h6'>
                                Order Details
                            </Typography>
                            {!isEditMode && (
                                <Button onClick={handleAddOrderDetail} size="small" variant="outlined">
                                    Add Item
                                </Button>
                            )}
                        </Box>

                        <Stack spacing={2}>
                            {formData.orderDetails?.map((detail, index) => (
                                <Box key={index} sx={{ border: '1px solid #ddd', borderRadius: 1, p: 2, bgcolor: '#f9f9f9', position: 'relative' }}>
                                    {!isEditMode && formData.orderDetails && formData.orderDetails.length > 1 && (
                                        <Button
                                            size="small"
                                            color="error"
                                            onClick={() => handleRemoveOrderDetail(index)}
                                            sx={{ position: 'absolute', top: 5, right: 5 }}
                                        >
                                            Remove
                                        </Button>
                                    )}

                                    <Stack spacing={2}>
                                        <FormControl fullWidth disabled={isEditMode}>
                                            <InputLabel>Hen Type</InputLabel>
                                            <Select
                                                value={detail.henType || ''}
                                                label="Hen Type"
                                                onChange={(e) => handleOrderDetailChange(index, 'henType', e.target.value)}
                                            >
                                                <MenuItem value="boiler">Boiler</MenuItem>
                                                <MenuItem value="layer">Layer</MenuItem>
                                                <MenuItem value="country_hen">Country Hen</MenuItem>
                                                <MenuItem value="lingapuram">Lingapuram</MenuItem>
                                            </Select>
                                        </FormControl>

                                        <Box sx={{ display: 'flex', gap: 2 }}>
                                            <TextField
                                                label='Bird Count'
                                                type='number'
                                                fullWidth
                                                value={detail.birdCount || ''}
                                                onChange={(e) => handleOrderDetailChange(index, 'birdCount', e.target.value ? Number(e.target.value) : undefined)}
                                                disabled={isEditMode}
                                            />
                                            <TextField
                                                label='Weight (Kg)'
                                                type='number'
                                                fullWidth
                                                value={detail.weightKg || ''}
                                                onChange={(e) => handleOrderDetailChange(index, 'weightKg', e.target.value ? Number(e.target.value) : undefined)}
                                                disabled={isEditMode}
                                            />
                                        </Box>
                                    </Stack>
                                </Box>
                            ))}
                        </Stack>
                    </Box>
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={handleSubmit} variant='contained' color='primary'>
                    {isEditMode ? 'Update' : 'Add'} Order
                </Button>
            </DialogActions>
        </Dialog>
    );
}
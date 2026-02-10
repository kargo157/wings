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
    Grid,
    Paper,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useGetApiShops } from '../../api/generated/shops/shops';
import type { ShopOrderInput, ShopOrderWithRelations, ShopOrderInputOrderDetailsItem, ShopOrderInputStatus } from '../../api/generated/models';
import { useGetApiHenTypes } from '../../api/generated/hen-types/hen-types';
import { useGetApiPoultryOrders } from '../../api/generated/poultry-orders/poultry-orders';

interface ShopOrdersFormProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (order: ShopOrderInput) => void;
    initialData?: ShopOrderWithRelations;
}

// Default initial state
const defaultFormState: ShopOrderInput = {
    shopName: '',
    shopCode: '',
    status: 'Ordered',
    orderDate: new Date().toISOString(),
    scheduledDeliveryDate: '',
    orderDetails: [],
    assignedVehicleId: undefined,
    poultryOrderCode: undefined,
};

export default function ShopOrdersForm({ open, onClose, onSubmit, initialData }: ShopOrdersFormProps) {
    const { data: shopsData, isLoading: shopsLoading, isError: shopsError } = useGetApiShops();
    const { data: henTypesData, isLoading: henTypesLoading, isError: henTypesError } = useGetApiHenTypes();
    const { data: poultryOrdersData } = useGetApiPoultryOrders();

    // Map API data to format expected by UI
    const henTypesList = henTypesData?.data?.map(ht => ({
        value: ht.code || '',
        label: ht.name || '',
    })) || [];
    const [formData, setFormData] = useState<ShopOrderInput>(defaultFormState);
    const isEditMode = Boolean(initialData);

    useEffect(() => {
        if (initialData) {
            setFormData({
                shopName: initialData.shopName || '',
                shopCode: initialData.shopCode || '',
                status: initialData.status as ShopOrderInputStatus || 'Ordered',
                orderDate: initialData.orderDate || new Date().toISOString(),
                scheduledDeliveryDate: initialData.scheduledDeliveryDate || '',
                assignedVehicleId: initialData.assignedVehicleId || undefined,
                poultryOrderCode: initialData.poultryOrderCode || undefined,
                orderDetails: initialData.orderDetails?.map(d => ({
                    henType: d.henType || '',
                    birdCount: d.birdCount ?? undefined,
                    weightKg: d.weightKg ?? undefined,
                })) || [],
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

    const handleOrderDetailChange = (henType: string, field: keyof ShopOrderInputOrderDetailsItem, value: string | number | undefined) => {
        setFormData((prev) => {
            const currentDetails = prev.orderDetails || [];
            const existingIndex = currentDetails.findIndex(d => d.henType === henType);

            const newDetails = [...currentDetails];

            if (existingIndex >= 0) {
                // Update existing
                newDetails[existingIndex] = {
                    ...newDetails[existingIndex],
                    [field]: value,
                };
            } else {
                // Add new
                newDetails.push({
                    henType,
                    birdCount: field === 'birdCount' ? (value as number) : undefined,
                    weightKg: field === 'weightKg' ? (value as number) : undefined,
                });
            }

            return { ...prev, orderDetails: newDetails };
        });
    };

    const handleSubmit = () => {
        if (!formData.shopCode) {
            alert('Please select a shop');
            return;
        }
        if (!formData.scheduledDeliveryDate) {
            alert('Please select a scheduled delivery date');
            return;
        }

        // Clean up order details: remove entries with no count and no weight
        const validDetails = formData.orderDetails?.filter(
            d => (d.birdCount !== undefined && d.birdCount > 0) || (d.weightKg !== undefined && d.weightKg > 0),
        ) || [];

        if (validDetails.length === 0) {
            alert('Please select at least one hen type quantity');
            return;
        }

        onSubmit({
            ...formData,
            orderDetails: validDetails,
        });
    };

    const getDetailValue = (henType: string, field: 'birdCount' | 'weightKg') => {
        const detail = formData.orderDetails?.find(d => d.henType === henType);
        return detail ? detail[field] : '';
    };

    if ((shopsLoading || henTypesLoading) && open) {
        return <Dialog open={open} onClose={onClose}><DialogContent><CircularProgress /></DialogContent></Dialog>;
    }

    if ((shopsError || henTypesError) && open) {
        return <Dialog open={open} onClose={onClose}><DialogContent><Alert severity='error'>Error loading data</Alert></DialogContent></Dialog>;
    }

    // Helper to find selected shop ID from shopCode (since ID is not input param)
    const selectedShopId = shopsData?.data?.find(s => s.code === formData.shopCode)?.id || '';

    return (
        <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
            <DialogTitle>{isEditMode ? 'Edit Shop Order' : 'Add Shop Order'}</DialogTitle>
            <DialogContent>
                <Stack spacing={3} sx={{ mt: 1 }}>
                    {isEditMode && (
                        <Alert severity='info'>
                            In Edit mode, you can only update the Status, Scheduled Delivery Date, and Assigned Vehicle.
                            Shop details and Order Line Items cannot be modified.
                        </Alert>
                    )}

                    <Box sx={{ display: 'flex', gap: 2 }}>
                        {/* Order Code (Read-only for Edit) */}
                        {isEditMode && (
                            <TextField
                                fullWidth
                                label='Order Code'
                                value={initialData?.orderCode || '-'}
                                disabled
                                slotProps={{
                                    input: { readOnly: true },
                                }}
                            />
                        )}

                        {/* Status */}
                        <FormControl fullWidth>
                            <InputLabel>Status</InputLabel>
                            <Select
                                value={formData.status || 'Ordered'}
                                onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value as ShopOrderInputStatus }))}
                                label='Status'
                            >
                                <MenuItem value='Ordered'>Ordered</MenuItem>
                                <MenuItem value='Out For Delivery'>Out For Delivery</MenuItem>
                                <MenuItem value='Delivered'>Delivered</MenuItem>
                                <MenuItem value='Cancelled'>Cancelled</MenuItem>
                            </Select>
                        </FormControl>

                        {/* Poultry Order Code */}
                        <FormControl fullWidth>
                            <InputLabel id="poultry-order-label">Poultry Order</InputLabel>
                            <Select
                                labelId="poultry-order-label"
                                value={formData.poultryOrderCode || ''}
                                onChange={(e) => setFormData((prev) => ({ ...prev, poultryOrderCode: e.target.value || null }))}
                                label='Poultry Order'
                            >
                                <MenuItem value=''>
                                    <em>None</em>
                                </MenuItem>
                                {poultryOrdersData?.data?.map((po) => (
                                    <MenuItem key={po.id} value={po.poultryOrderCode}>
                                        {po.poultryOrderCode}
                                    </MenuItem>
                                ))}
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

                    {/* Order Details Grid */}
                    <Box>
                        <Typography variant='h6' gutterBottom>
                            Order Details
                        </Typography>

                        <Grid container spacing={2}>
                            {henTypesList.map((type) => (
                                <Grid size={{ xs: 12, sm: 6 }} key={type.value}>
                                    <Paper variant='outlined' sx={{ p: 2 }}>
                                        <Typography variant='subtitle2' gutterBottom sx={{ fontWeight: 'bold' }}>
                                            {type.label}
                                        </Typography>
                                        <Box sx={{ display: 'flex', gap: 2 }}>
                                            <TextField
                                                label='Bird Count'
                                                type='number'
                                                size='small'
                                                fullWidth
                                                value={getDetailValue(type.value, 'birdCount')}
                                                onChange={(e) => handleOrderDetailChange(type.value, 'birdCount', e.target.value ? Number(e.target.value) : undefined)}
                                                disabled={isEditMode}
                                                inputProps={{ min: 0 }}
                                            />
                                            <TextField
                                                label='Weight (Kg)'
                                                type='number'
                                                size='small'
                                                fullWidth
                                                value={getDetailValue(type.value, 'weightKg')}
                                                onChange={(e) => handleOrderDetailChange(type.value, 'weightKg', e.target.value ? Number(e.target.value) : undefined)}
                                                disabled={isEditMode}
                                                inputProps={{ min: 0, step: 0.1 }}
                                            />
                                        </Box>
                                    </Paper>
                                </Grid>
                            ))}
                        </Grid>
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

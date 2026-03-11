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
    useTheme,
    useMediaQuery,
} from '@mui/material';
import toast from 'react-hot-toast';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useGetApiShops } from '../../api/generated/shops/shops';
import type { ShopOrderInput, ShopOrderWithRelations, ShopOrderInputOrderDetailsItem, ShopOrderInputStatus } from '../../api/generated/models';
import { useGetApiHenTypes } from '../../api/generated/hen-types/hen-types';

interface ShopOrdersFormProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (order: ShopOrderInput) => void;
    initialData?: ShopOrderWithRelations;
}

const defaultFormState: ShopOrderInput = {
    shopName: '',
    shopCode: '',
    status: 'Ordered',
    orderDate: new Date().toISOString(),
    orderDetails: [],
    assignedVehicleId: undefined,
    poultryOrderCode: undefined,
};

export default function ShopOrdersForm({ open, onClose, onSubmit, initialData }: ShopOrdersFormProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const { data: shopsData, isLoading: shopsLoading, isError: shopsError } = useGetApiShops();
    const { data: henTypesData, isLoading: henTypesLoading, isError: henTypesError } = useGetApiHenTypes();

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
                assignedVehicleId: initialData.assignedVehicleId || undefined,
                poultryOrderCode: initialData.poultryOrderCode || undefined,
                orderDetails: initialData.orderDetails?.map(d => ({
                    henType: d.henType || '',
                    birdCount: d.birdCount ?? undefined,
                    weightKg: d.weightKg ?? undefined,
                })) || [],
            });
        } else {
            setFormData({ ...defaultFormState, orderDate: new Date().toISOString() });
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
                newDetails[existingIndex] = { ...newDetails[existingIndex], [field]: value };
            } else {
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
            toast.error('Please select a shop');
            return;
        }

        const validDetails = formData.orderDetails?.filter(
            d => (d.birdCount !== undefined && d.birdCount > 0) || (d.weightKg !== undefined && d.weightKg > 0),
        ) || [];

        if (validDetails.length === 0) {
            toast.error('Please add at least one hen type quantity');
            return;
        }

        onSubmit({ ...formData, orderDetails: validDetails });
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

    const selectedShopId = shopsData?.data?.find(s => s.code === formData.shopCode)?.id || '';

    return (
        <Dialog open={open} onClose={onClose} maxWidth={isMobile ? 'xs' : 'md'} fullWidth>
            <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600, px: { xs: 2, sm: 3 } }}>{isEditMode ? 'Edit Shop Order' : 'Add Shop Order'}</DialogTitle>
            <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                <Stack spacing={3} sx={{ mt: 1 }}>

                    {/* Shop + Shop Code */}
                    <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                        <FormControl fullWidth required>
                            <InputLabel id='shop-select-label'>Shop Name</InputLabel>
                            <Select
                                labelId='shop-select-label'
                                value={selectedShopId}
                                onChange={(e) => handleShopChange(Number(e.target.value))}
                                label='Shop Name'
                                size='small'
                            >
                                {shopsData?.data?.map((shop) => (
                                    <MenuItem key={shop.id} value={shop.id}>
                                        {shop.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* Shop Code — auto-filled, read-only */}
                        <TextField
                            fullWidth
                            label='Shop Code'
                            value={formData.shopCode}
                            slotProps={{ input: { readOnly: true } }}
                            size='small'
                        />
                    </Box>

                    {/* Order Date + Status */}
                    <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                        <DatePicker
                            label='Order Date'
                            value={new Date(formData.orderDate || new Date())}
                            onChange={(date) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    orderDate: date?.toISOString() || new Date().toISOString(),
                                }))
                            }
                            slotProps={{ textField: { fullWidth: true, size: 'small' } }}
                        />

                        <FormControl fullWidth>
                            <InputLabel>Status</InputLabel>
                            <Select
                                value={formData.status || 'Ordered'}
                                onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value as ShopOrderInputStatus }))}
                                label='Status'
                                size='small'
                            >
                                <MenuItem value='Ordered'>Ordered</MenuItem>
                                <MenuItem value='Out For Delivery'>Out For Delivery</MenuItem>
                                <MenuItem value='Delivered'>Delivered</MenuItem>
                                <MenuItem value='Cancelled'>Cancelled</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>

                    {/* Order Details */}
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
                                        <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                                            <TextField
                                                label='Bird Count'
                                                type='number'
                                                size='small'
                                                fullWidth
                                                value={getDetailValue(type.value, 'birdCount')}
                                                onChange={(e) => handleOrderDetailChange(type.value, 'birdCount', e.target.value ? Number(e.target.value) : undefined)}
                                                inputProps={{ min: 0 }}
                                            />
                                            <TextField
                                                label='Weight (Kg)'
                                                type='number'
                                                size='small'
                                                fullWidth
                                                value={getDetailValue(type.value, 'weightKg')}
                                                onChange={(e) => handleOrderDetailChange(type.value, 'weightKg', e.target.value ? Number(e.target.value) : undefined)}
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
            <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
                <Button onClick={onClose} sx={{ width: { xs: '100%', sm: 'auto' } }}>Cancel</Button>
                <Button onClick={handleSubmit} variant='contained' color='primary' sx={{ width: { xs: '100%', sm: 'auto' } }}>
                    {isEditMode ? 'Update' : 'Add'} Order
                </Button>
            </DialogActions>
        </Dialog>
    );
}

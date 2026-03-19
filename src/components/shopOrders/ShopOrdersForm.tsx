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
    Chip,
    Divider,
    IconButton,
    Tooltip,
    useTheme,
    useMediaQuery,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import toast from 'react-hot-toast';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useGetApiShops } from '../../api/generated/shops/shops';
import type { ShopOrderInput, ShopOrderWithRelations, ShopOrderInputOrderDetailsItem } from '../../api/generated/models';
import { useGetApiHenTypes } from '../../api/generated/hen-types/hen-types';
import { useTodayRate } from '../../api/custom/ordersApi';
import type { Rate } from '../../api/generated/models';

// Extend ShopOrderInput to carry rateId for the new pricing logic
type FormData = ShopOrderInput & { rateId?: number };

interface ShopOrdersFormProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (order: FormData) => void;
    initialData?: ShopOrderWithRelations;
}

const defaultFormState: FormData = {
    shopName: '',
    shopCode: '',
    status: 'Approve' as ShopOrderInput['status'],
    orderDate: new Date().toISOString(),
    orderDetails: [],
    assignedVehicleId: undefined,
    poultryOrderCode: undefined,
    rateId: undefined,
};

const getEffectivePrice = (rate: Rate, choosePrice?: string | null): number => {
    if (choosePrice === 'CTBTA') return Number(rate.ctbta ?? 0);
    if (choosePrice === 'CPWA') return Number(rate.cpwa ?? 0);
    return Number(rate.vencob ?? 0);
};

export default function ShopOrdersForm({ open, onClose, onSubmit, initialData }: ShopOrdersFormProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const { data: shopsData, isLoading: shopsLoading, isError: shopsError } = useGetApiShops();
    const { data: henTypesData, isLoading: henTypesLoading, isError: henTypesError } = useGetApiHenTypes();
    const { data: todayRateData } = useTodayRate();

    const todayRate: Rate | undefined = todayRateData?.data;

    const henTypesList = henTypesData?.data?.map(ht => ({
        value: ht.code || '',
        label: ht.name || '',
        avgWeightPerHen: (ht as { avgWeightPerHen?: number }).avgWeightPerHen,
    })) || [];

    const [formData, setFormData] = useState<FormData>(defaultFormState);
    const isEditMode = Boolean(initialData);

    const selectedShop = shopsData?.data?.find(s => s.code === formData.shopCode);
    const choosePrice = selectedShop?.choosePrice;

    useEffect(() => {
        if (open) {
            if (initialData) {
                setFormData({
                    shopName: initialData.shopName || '',
                    shopCode: initialData.shopCode || '',
                    status: (initialData.status as FormData['status']) || ('Approve' as FormData['status']),
                    orderDate: initialData.orderDate || new Date().toISOString(),
                    assignedVehicleId: initialData.assignedVehicleId || undefined,
                    poultryOrderCode: initialData.poultryOrderCode || undefined,
                    orderDetails: initialData.orderDetails?.map(d => ({
                        henType: d.henType || '',
                        birdCount: d.birdCount ?? undefined,
                        weightKg: d.weightKg ?? undefined,
                    })) || [],
                    rateId: (initialData as FormData & { rateId?: number }).rateId,
                });
            } else {
                setFormData({ ...defaultFormState, orderDate: new Date().toISOString(), rateId: todayRate?.id });
            }
        }
    }, [initialData, open, todayRate?.id]);

    useEffect(() => {
        if (todayRate?.id && !isEditMode && open) {
            setFormData(prev => ({ ...prev, rateId: todayRate.id }));
        }
    }, [todayRate?.id, isEditMode, open]);

    const handleShopChange = (shopId: number) => {
        const shop = shopsData?.data?.find(s => s.id === shopId);
        if (shop) {
            setFormData(prev => ({ ...prev, shopName: shop.name || '', shopCode: shop.code || '' }));
        }
    };

    const getAvgWeight = (henTypeCode: string): number | undefined => {
        if (!todayRate?.rateDetails) return undefined;
        return todayRate.rateDetails.find(rd => rd.henType?.code === henTypeCode)?.avgWeightPerHen;
    };

    const getTentativeRate = (henTypeCode: string): number | undefined => {
        if (!todayRate?.rateDetails) return undefined;
        return todayRate.rateDetails.find(rd => rd.henType?.code === henTypeCode)?.tentativeRate;
    };

    const handleOrderDetailChange = (
        henType: string,
        field: keyof ShopOrderInputOrderDetailsItem,
        value: string | number | undefined,
    ) => {
        setFormData(prev => {
            const currentDetails = prev.orderDetails || [];
            const existingIndex = currentDetails.findIndex(d => d.henType === henType);
            const newDetails = [...currentDetails];

            let updatedEntry: ShopOrderInputOrderDetailsItem =
                existingIndex >= 0
                    ? { ...newDetails[existingIndex], [field]: value }
                    : {
                          henType,
                          birdCount: field === 'birdCount' ? (value as number) : undefined,
                          weightKg: field === 'weightKg' ? (value as number) : undefined,
                      };

            if (field === 'birdCount' && value !== undefined && value !== '') {
                const count = Number(value);
                const avgWeight = getAvgWeight(henType);
                if (avgWeight && count > 0) {
                    updatedEntry.weightKg = parseFloat((count * avgWeight).toFixed(2));
                }
            }

            if (existingIndex >= 0) {
                newDetails[existingIndex] = updatedEntry;
            } else {
                newDetails.push(updatedEntry);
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
        return detail ? (detail[field] ?? '') : '';
    };

    if ((shopsLoading || henTypesLoading) && open) {
        return <Dialog open={open} onClose={onClose}><DialogContent><CircularProgress /></DialogContent></Dialog>;
    }
    if ((shopsError || henTypesError) && open) {
        return <Dialog open={open} onClose={onClose}><DialogContent><Alert severity='error'>Error loading data</Alert></DialogContent></Dialog>;
    }

    const selectedShopId = shopsData?.data?.find(s => s.code === formData.shopCode)?.id || '';
    const effectivePrice = todayRate ? getEffectivePrice(todayRate, choosePrice) : null;

    return (
        <Dialog open={open} onClose={onClose} maxWidth={isMobile ? 'xs' : 'md'} fullWidth>
            <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600, px: { xs: 2, sm: 3 } }}>
                {isEditMode ? 'Edit Shop Order' : 'Add Shop Order'}
            </DialogTitle>

            <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                <Stack spacing={3} sx={{ mt: 1 }}>

                    {/* Today's Rate Summary */}
                    {todayRate ? (
                        <Paper
                            variant='outlined'
                            sx={{
                                p: 2,
                                bgcolor: theme.palette.mode === 'dark' ? 'rgba(99,102,241,0.08)' : 'rgba(99,102,241,0.05)',
                                borderColor: 'primary.main',
                                borderRadius: 2,
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, flexWrap: 'wrap', gap: 1 }}>
                                <Typography variant='subtitle2' color='primary' fontWeight={700}>Today's Rate</Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <Chip label={`Linked Rate #${todayRate.id}`} size='small' color='primary' variant='outlined' />
                                    <Tooltip title="Edit today's rate">
                                        <IconButton size='small' onClick={() => window.open('/rates', '_blank')} color='primary'>
                                            <EditIcon fontSize='small' />
                                        </IconButton>
                                    </Tooltip>
                                </Box>
                            </Box>
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                <Chip label={`VENCOB: ₹${Number(todayRate.vencob ?? 0).toFixed(2)}`} size='small' variant={!choosePrice ? 'filled' : 'outlined'} color={!choosePrice ? 'primary' : 'default'} />
                                <Chip label={`CTBTA: ₹${Number(todayRate.ctbta ?? 0).toFixed(2)}`} size='small' variant={choosePrice === 'CTBTA' ? 'filled' : 'outlined'} color={choosePrice === 'CTBTA' ? 'primary' : 'default'} />
                                <Chip label={`CPWA: ₹${Number(todayRate.cpwa ?? 0).toFixed(2)}`} size='small' variant={choosePrice === 'CPWA' ? 'filled' : 'outlined'} color={choosePrice === 'CPWA' ? 'primary' : 'default'} />
                            </Box>
                            {effectivePrice !== null && choosePrice && (
                                <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
                                    Shop uses {choosePrice} — effective price: ₹{effectivePrice.toFixed(2)}/kg
                                </Typography>
                            )}
                        </Paper>
                    ) : (
                        <Alert severity='info' sx={{ borderRadius: 2 }}>
                            No rate found for today. Bird weight auto-calculation unavailable.
                        </Alert>
                    )}

                    {/* Shop + Shop Code */}
                    <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                        <FormControl fullWidth required>
                            <InputLabel id='shop-select-label'>Shop Name</InputLabel>
                            <Select labelId='shop-select-label' value={selectedShopId} onChange={(e) => handleShopChange(Number(e.target.value))} label='Shop Name' size='small'>
                                {shopsData?.data?.map((shop) => (
                                    <MenuItem key={shop.id} value={shop.id}>
                                        {shop.name}
                                        {shop.choosePrice && <Chip label={shop.choosePrice} size='small' sx={{ ml: 1 }} />}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <TextField fullWidth label='Shop Code' value={formData.shopCode} slotProps={{ input: { readOnly: true } }} size='small' />
                    </Box>

                    {/* Order Date + Status */}
                    <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                        <DatePicker
                            label='Order Date'
                            value={new Date(formData.orderDate || new Date())}
                            onChange={(date) => setFormData(prev => ({ ...prev, orderDate: date?.toISOString() || new Date().toISOString() }))}
                            slotProps={{ textField: { fullWidth: true, size: 'small' } }}
                        />
                        <FormControl fullWidth>
                            <InputLabel>Status</InputLabel>
                            <Select value={formData.status || 'Approve'} onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as FormData['status'] }))} label='Status' size='small'>
                                <MenuItem value='Approve'>Approve</MenuItem>
                                <MenuItem value='Ordered'>Ordered</MenuItem>
                                <MenuItem value='Out For Delivery'>Out For Delivery</MenuItem>
                                <MenuItem value='Delivered'>Delivered</MenuItem>
                                <MenuItem value='Cancelled'>Cancelled</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>

                    {/* Order Details */}
                    <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                            <Typography variant='h6'>Order Details</Typography>
                            {todayRate && <Typography variant='caption' color='text.secondary'>Weight auto-calculated from bird count</Typography>}
                        </Box>
                        <Grid container spacing={2}>
                            {henTypesList.map((type) => {
                                const tentativeRate = getTentativeRate(type.value);
                                const avgWeight = getAvgWeight(type.value);
                                const birdCount = getDetailValue(type.value, 'birdCount') as number | '';

                                return (
                                    <Grid size={{ xs: 12, sm: 6 }} key={type.value}>
                                        <Paper variant='outlined' sx={{ p: 2 }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                                <Typography variant='subtitle2' sx={{ fontWeight: 'bold' }}>{type.label}</Typography>
                                                {tentativeRate !== undefined && (
                                                    <Chip label={`₹${Number(tentativeRate).toFixed(2)}/kg`} size='small' color='success' variant='outlined' />
                                                )}
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                                                <TextField
                                                    label='Bird Count'
                                                    type='number'
                                                    size='small'
                                                    fullWidth
                                                    value={birdCount}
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
                                                    helperText={avgWeight && birdCount ? `≈ ${(Number(birdCount) * avgWeight).toFixed(2)} kg auto` : avgWeight ? `${avgWeight} kg/bird` : undefined}
                                                />
                                            </Box>
                                        </Paper>
                                    </Grid>
                                );
                            })}
                        </Grid>
                    </Box>

                    {/* Estimated Summary */}
                    {todayRate && effectivePrice !== null && formData.orderDetails?.some(d => d.weightKg && d.weightKg > 0) && (
                        <>
                            <Divider />
                            <Box>
                                <Typography variant='subtitle2' color='text.secondary' gutterBottom>Estimated Summary</Typography>
                                {formData.orderDetails.filter(d => d.weightKg && d.weightKg > 0).map(d => {
                                    const discount = Number(selectedShop?.discountPrice ?? 0);
                                    const additional = Number(selectedShop?.additionalPrice ?? 0);
                                    const lineAmt = (effectivePrice - discount + additional) * (d.weightKg ?? 0);
                                    return (
                                        <Box key={d.henType} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
                                            <Typography variant='body2'>{d.henType}: {d.birdCount ? `${d.birdCount} birds × ` : ''}{d.weightKg} kg</Typography>
                                            <Typography variant='body2' fontWeight={700}>₹{lineAmt.toFixed(2)}</Typography>
                                        </Box>
                                    );
                                })}
                            </Box>
                        </>
                    )}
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

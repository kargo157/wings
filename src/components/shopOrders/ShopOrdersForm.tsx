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
import { useGetApiRates, useGetApiRateNames } from '../../api/generated/rates/rates';
import type { RateName } from '../../api/generated/models';
import { resolveRateEntry } from '../../utils/rateNameUtils';
import { useTodayRate } from '../../api/custom/ordersApi';
import type { Rate } from '../../api/generated/models';
import { format } from 'date-fns';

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

// Rate values live in detail.values keyed by the hen type's configured
// rate names; keys are matched case-insensitively and resolve through the
// registry's aliases so renamed rate names still find old rows' values
const getRateValueByName = (detail: NonNullable<Rate['rateDetails']>[number] | undefined, rateName: string, registry?: RateName[]): number | undefined => {
    const values = (detail?.values || {}) as Record<string, number | null>;
    const value = resolveRateEntry(values, rateName, registry);
    return value !== null && value !== undefined ? Number(value) : undefined;
};

const getRateDetailValue = (rate: Rate, key: string, registry?: RateName[]): number => {
    for (const detail of rate.rateDetails ?? []) {
        const val = getRateValueByName(detail, key, registry);
        if (val !== undefined) {return val;}
    }
    return 0;
};

const getEffectivePrice = (rate: Rate, choosePrice?: string | null, registry?: RateName[]): number => {
    if (choosePrice === 'CTBTA') {return getRateDetailValue(rate, 'ctbta', registry);}
    if (choosePrice === 'CPWA') {return getRateDetailValue(rate, 'cpwa', registry);}
    return getRateDetailValue(rate, 'vencob', registry);
};

export default function ShopOrdersForm({ open, onClose, onSubmit, initialData }: ShopOrdersFormProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const { data: shopsData, isLoading: shopsLoading, isError: shopsError } = useGetApiShops();
    const { data: henTypesData, isLoading: henTypesLoading, isError: henTypesError } = useGetApiHenTypes();
    const { data: todayRateData } = useTodayRate();

    const todayRate: Rate | undefined = todayRateData?.data;

    // Active rate = whichever rate is linked (could be today's or a manually picked one)
    const getActiveRate = (): Rate | undefined => {
        if (!formData.rateId) {return todayRate;}
        return allRates.find(r => r.id === formData.rateId) ?? todayRate;
    };

    const henTypesList = henTypesData?.data?.map(ht => ({
        value: ht.code || '',
        label: ht.name || '',
    })) || [];

    const { data: allRatesData } = useGetApiRates();
    const { data: rateNamesData } = useGetApiRateNames();
    const rateNameRegistry = rateNamesData?.data;
    const allRates: Rate[] = (allRatesData?.data as Rate[] | undefined) || [];

    const [formData, setFormData] = useState<FormData>(defaultFormState);
    const [showRatePicker, setShowRatePicker] = useState(false);
    const isEditMode = Boolean(initialData);

    const selectedShop = shopsData?.data?.find(s => s.code === formData.shopCode);
    const choosePrice = selectedShop?.choosePrice;

    useEffect(() => {
        if (open) {
            setShowRatePicker(false);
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

    const activeRate = getActiveRate();

    const getAvgWeight = (henTypeCode: string): number | undefined => {
        if (!activeRate?.rateDetails) {return undefined;}
        const detail = activeRate.rateDetails.find(rd => rd.henType?.code === henTypeCode);
        return getRateValueByName(detail, 'Avg Weight Per Hen', rateNameRegistry);
    };

    const getTentativeRate = (henTypeCode: string): number | undefined => {
        if (!activeRate?.rateDetails) {return undefined;}
        const detail = activeRate.rateDetails.find(rd => rd.henType?.code === henTypeCode);
        return getRateValueByName(detail, 'Tentative Price', rateNameRegistry);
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

            const updatedEntry: ShopOrderInputOrderDetailsItem =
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

            if (field === 'weightKg' && value !== undefined && value !== '') {
                const weight = Number(value);
                const avgWeight = getAvgWeight(henType);
                if (avgWeight && avgWeight > 0 && weight > 0) {
                    updatedEntry.birdCount = Math.round(weight / avgWeight);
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
    const effectivePrice = activeRate ? getEffectivePrice(activeRate, choosePrice, rateNameRegistry) : null;

    return (
        <Dialog open={open} onClose={onClose} maxWidth={isMobile ? 'xs' : 'md'} fullWidth>
            <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600, px: { xs: 2, sm: 3 } }}>
                {isEditMode ? 'Edit Shop Order' : 'Add Shop Order'}
            </DialogTitle>

            <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                <Stack spacing={3} sx={{ mt: 1 }}>

                    {/* Shop Name + Order Date — single row on md+, stacked on xs */}
                    <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                        <FormControl fullWidth required>
                            <InputLabel id='shop-select-label'>Shop Name</InputLabel>
                            <Select
                                labelId='shop-select-label'
                                value={selectedShopId}
                                onChange={(e) => handleShopChange(Number(e.target.value))}
                                label='Shop Name'
                                size='small'
                                renderValue={(val) => {
                                    const s = shopsData?.data?.find(sh => sh.id === val);
                                    if (!s) {return '';}
                                    const meta = [(s as { zone?: string }).zone, s.code].filter(Boolean).join(' · ');
                                    return (
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <span>{s.name}</span>
                                            {meta && <Typography variant='caption' color='text.secondary'>{meta}</Typography>}
                                        </Box>
                                    );
                                }}
                            >
                                {shopsData?.data?.map((shop) => {
                                    const meta = [(shop as { zone?: string }).zone, shop.code].filter(Boolean).join(' · ');
                                    return (
                                        <MenuItem key={shop.id} value={shop.id}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                                                <span style={{ flex: 1 }}>{shop.name}</span>
                                                {meta && <Typography variant='caption' color='text.secondary'>{meta}</Typography>}
                                                {shop.choosePrice && <Chip label={shop.choosePrice} size='small' />}
                                            </Box>
                                        </MenuItem>
                                    );
                                })}
                            </Select>
                        </FormControl>

                        <DatePicker
                            label='Order Date'
                            value={new Date(formData.orderDate || new Date())}
                            onChange={(date) => setFormData(prev => ({ ...prev, orderDate: date?.toISOString() || new Date().toISOString() }))}
                            slotProps={{ textField: { fullWidth: true, size: 'small' } }}
                        />
                    </Box>

                    {/* Rate Panel — shown only after a shop is selected */}
                    {formData.shopCode && (
                        activeRate ? (
                            <Paper
                                variant='outlined'
                                sx={{
                                    px: 1.5, py: 1,
                                    bgcolor: theme.palette.mode === 'dark' ? 'rgba(99,102,241,0.08)' : 'rgba(99,102,241,0.05)',
                                    borderColor: 'primary.main',
                                    borderRadius: 2,
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                                    <Typography variant='caption' color='primary' fontWeight={700} sx={{ whiteSpace: 'nowrap' }}>
                                        {activeRate.id === todayRate?.id ? "Today's Rate" : 'Linked Rate'}
                                    </Typography>
                                    {choosePrice === 'CTBTA' && <Chip label={`CTBTA: ₹${getRateDetailValue(activeRate, 'ctbta', rateNameRegistry).toFixed(2)}`} size='small' variant='filled' color='primary' />}
                                    {choosePrice === 'CPWA'  && <Chip label={`CPWA: ₹${getRateDetailValue(activeRate, 'cpwa', rateNameRegistry).toFixed(2)}`}  size='small' variant='filled' color='primary' />}
                                    {(!choosePrice || (choosePrice as string) === 'VENCOB') && <Chip label={`VENCOB: ₹${getRateDetailValue(activeRate, 'vencob', rateNameRegistry).toFixed(2)}`} size='small' variant='filled' color='primary' />}
                                    <Chip label={`${activeRate.date ? format(new Date(activeRate.date), 'dd MMM yyyy') : `#${activeRate.id}`}`} size='small' color='primary' variant='outlined' />
                                    <Tooltip title='Change rate'>
                                        <IconButton size='small' onClick={() => setShowRatePicker(p => !p)} color='primary' sx={{ ml: 'auto' }}>
                                            <EditIcon sx={{ fontSize: 16 }} />
                                        </IconButton>
                                    </Tooltip>
                                </Box>

                                {/* Rate picker dropdown */}
                                {showRatePicker && (
                                    <FormControl fullWidth size='small' sx={{ mt: 1 }}>
                                        <InputLabel>Select Rate</InputLabel>
                                        <Select
                                            value={formData.rateId ?? activeRate.id ?? ''}
                                            label='Select Rate'
                                            onChange={(e) => {
                                                const picked = allRates.find(r => r.id === Number(e.target.value));
                                                if (picked) {
                                                    setFormData(prev => ({ ...prev, rateId: picked.id }));
                                                    setShowRatePicker(false);
                                                }
                                            }}
                                        >
                                            {allRates.map(r => {
                                                const rPriceKey = choosePrice === 'CTBTA' ? 'ctbta' : choosePrice === 'CPWA' ? 'cpwa' : 'vencob';
                                                const rPrice = getRateDetailValue(r, rPriceKey, rateNameRegistry);
                                                const label = choosePrice ?? 'VENCOB';
                                                return (
                                                    <MenuItem key={r.id} value={r.id}>
                                                        {r.date ? format(new Date(r.date), 'dd MMM yyyy') : `Rate #${r.id}`}
                                                        {r.id === todayRate?.id && ' (Today)'}
                                                        {' — '}{label} ₹{Number(rPrice ?? 0).toFixed(2)}
                                                    </MenuItem>
                                                );
                                            })}
                                        </Select>
                                    </FormControl>
                                )}
                            </Paper>
                        ) : (
                            <Alert severity='info' sx={{ borderRadius: 2 }}>
                                No rate found for today. Bird weight auto-calculation unavailable.
                            </Alert>
                        )
                    )}

                    {/* Order Details */}
                    <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                            <Typography variant='h6'>Order Details</Typography>
                            {activeRate && <Typography variant='caption' color='text.secondary'>Weight auto-calculated from bird count</Typography>}
                        </Box>
                        <Grid container spacing={2}>
                            {(activeRate?.rateDetails?.length
                                ? henTypesList.filter(t => activeRate.rateDetails!.some(rd => rd.henType?.code === t.value))
                                : henTypesList
                            ).map((type) => {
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
                    {activeRate && effectivePrice !== null && formData.orderDetails?.some(d => d.weightKg && d.weightKg > 0) && (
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

import { type FC, useState, useEffect } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    TextField,
    Alert,
    useTheme,
    useMediaQuery,
} from '@mui/material';
import { usePutApiShopsId } from '../../api/generated/shops/shops';
import { useGetApiRateNames } from '../../api/generated/rates/rates';
import { useGetApiZones } from '../../api/generated/zones/zones';
import type { Shop, ShopInput, ShopInputStatus } from '../../api/generated/models';

interface EditShopProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    shop: Shop;
}

interface EditShopFormData extends ShopInput {
    priceType?: 'Discount' | 'Additional';
    priceValue?: number;
}

const getInitialFormData = (shop: Shop): EditShopFormData => {
    const discountPrice = shop.discountPrice ?? 0;
    const additionalPrice = shop.additionalPrice ?? 0;
    const priceType = additionalPrice > 0 ? 'Additional' : 'Discount';
    const priceValue = additionalPrice > 0 ? additionalPrice : discountPrice;

    return {
        code: shop.code || '',
        name: shop.name || '',
        owner: shop.owner || '',
        zone: shop.zone || '',
        city: shop.city || '',
        district: shop.district || '',
        state: shop.state || '',
        pin_code: shop.pin_code || '',
        country: shop.country || 'India',
        status: (shop.status as ShopInputStatus) || 'Active',
        discountPrice,
        additionalPrice,
        choosePrice: shop.choosePrice || 'Billing Price',
        priceType,
        priceValue,
    };
};

const EditShop: FC<EditShopProps> = ({ open, onClose, onSuccess, shop }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [formData, setFormData] = useState<EditShopFormData>(getInitialFormData(shop));
    const [errors, setErrors] = useState<Partial<Record<keyof EditShopFormData, string>>>({});
    const { data: rateNamesResponse } = useGetApiRateNames();
    const rateNames = rateNamesResponse?.data || [];
    const { data: zonesResponse } = useGetApiZones();
    const zones = zonesResponse?.data || [];
    const { mutate: updateShop, isPending, error: apiError } = usePutApiShopsId();

    useEffect(() => {
        if (shop) {
            setFormData(getInitialFormData(shop));
        }
    }, [shop]);

    const validateForm = () => {
        const newErrors: Partial<Record<keyof EditShopFormData, string>> = {};

        // Code is optional — auto-generated on the backend when blank
        if (!formData.name) {
            newErrors.name = 'Name is required';
        }
        if ((formData.priceValue ?? 0) < 0) {
            newErrors.priceValue = 'Price value cannot be negative';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (validateForm() && shop.id) {
            const submitData: ShopInput = {
                code: formData.code,
                name: formData.name,
                owner: formData.owner || '',
                zone: formData.zone || '',
                city: formData.city || '',
                district: formData.district || '',
                state: formData.state || '',
                pin_code: formData.pin_code || '',
                country: formData.country || 'India',
                status: formData.status || 'Active',
                choosePrice: formData.choosePrice,
                discountPrice: formData.priceType === 'Discount' ? (formData.priceValue ?? 0) : 0,
                additionalPrice: formData.priceType === 'Additional' ? (formData.priceValue ?? 0) : 0,
            };
            updateShop({ id: shop.id, data: submitData }, {
                onSuccess: () => {
                    onSuccess();
                },
            });
        }
    };

    const handleClose = () => {
        setFormData(getInitialFormData(shop));
        setErrors({});
        onClose();
    };

    const handleChange = (field: keyof ShopInput, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth={isMobile ? 'xs' : 'sm'} fullWidth>
            <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600, px: { xs: 2, sm: 3 } }}>Edit Shop</DialogTitle>
            <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                {apiError && (
                    <Alert severity='error' sx={{ mb: 2 }}>
                        Failed to update shop: {apiError.message}
                    </Alert>
                )}
                <Box component='form' sx={{ pt: 2 }}>
                    {/* Code is immutable after creation — not shown in edit */}
                    <TextField
                        fullWidth
                        label='Name'
                        size='small'
                        value={formData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        error={!!errors.name}
                        helperText={errors.name}
                        margin='normal'
                    />
                    <TextField
                        fullWidth
                        label='Owner'
                        size='small'
                        value={formData.owner || ''}
                        onChange={(e) => handleChange('owner', e.target.value)}
                        error={!!errors.owner}
                        helperText={errors.owner}
                        margin='normal'
                    />
                    <FormControl fullWidth margin='normal'>
                        <InputLabel>Zone</InputLabel>
                        <Select
                            value={formData.zone || ''}
                            label='Zone'
                            onChange={(e) => handleChange('zone', e.target.value)}
                            size='small'
                        >
                            <MenuItem value=''>
                                <em>Select Zone</em>
                            </MenuItem>
                            {/* Preserve a legacy zone value that isn't in the catalog */}
                            {formData.zone && !zones.some((z) => z.name === formData.zone) && (
                                <MenuItem value={formData.zone}>{formData.zone}</MenuItem>
                            )}
                            {zones.map((zone) => (
                                <MenuItem key={zone.id} value={zone.name}>
                                    {zone.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <TextField
                        fullWidth
                        label='City'
                        size='small'
                        value={formData.city || ''}
                        onChange={(e) => handleChange('city', e.target.value)}
                        margin='normal'
                    />
                    <TextField
                        fullWidth
                        label='District'
                        size='small'
                        value={formData.district || ''}
                        onChange={(e) => handleChange('district', e.target.value)}
                        margin='normal'
                    />
                    <TextField
                        fullWidth
                        label='State'
                        size='small'
                        value={formData.state || ''}
                        onChange={(e) => handleChange('state', e.target.value)}
                        margin='normal'
                    />
                    <TextField
                        fullWidth
                        label='Pin Code'
                        size='small'
                        value={formData.pin_code || ''}
                        onChange={(e) => handleChange('pin_code', e.target.value)}
                        margin='normal'
                    />
                    <TextField
                        fullWidth
                        label='Country'
                        size='small'
                        value={formData.country || 'India'}
                        onChange={(e) => handleChange('country', e.target.value)}
                        margin='normal'
                    />
                    <FormControl fullWidth margin='normal'>
                        <InputLabel>Price Adjustment</InputLabel>
                        <Select
                            value={formData.priceType || 'Discount'}
                            label='Price Adjustment'
                            onChange={(e) => {
                                const type = e.target.value as 'Discount' | 'Additional';
                                setFormData(prev => ({ ...prev, priceType: type, priceValue: 0 }));
                            }}
                            size='small'
                        >
                            <MenuItem value='Discount'>Discount (choose one)</MenuItem>
                            <MenuItem value='Additional'>Additional Charge (choose one)</MenuItem>
                        </Select>
                    </FormControl>
                    <TextField
                        fullWidth
                        type='number'
                        label='Price Value'
                        size='small'
                        value={formData.priceValue ?? 0}
                        onChange={(e) => {
                            const parsed = e.target.value === '' ? 0 : Number(e.target.value);
                            setFormData(prev => ({ ...prev, priceValue: Number.isNaN(parsed) ? 0 : parsed }));
                            if (errors.priceValue) {
                                setErrors(prev => ({ ...prev, priceValue: '' }));
                            }
                        }}
                        error={!!errors.priceValue}
                        helperText={errors.priceValue}
                        margin='normal'
                        inputProps={{ min: 0, step: '0.01' }}
                    />
                    <FormControl fullWidth margin='normal'>
                        <InputLabel>Choose Price</InputLabel>
                        <Select
                            value={formData.choosePrice || 'Billing Price'}
                            label='Choose Price'
                            onChange={(e) => handleChange('choosePrice', e.target.value)}
                            size='small'
                        >
                            <MenuItem value='Billing Price'>Billing Price (Default)</MenuItem>
                            <MenuItem value='VENCOB'>VENCOB</MenuItem>
                            <MenuItem value='CTBTA'>CTBTA</MenuItem>
                            <MenuItem value='CPWA'>CPWA</MenuItem>
                            {rateNames
                                .filter((rateName) => rateName.name && !['Billing Price', 'VENCOB', 'CTBTA', 'CPWA'].includes(rateName.name))
                                .map((rateName) => (
                                    <MenuItem key={rateName.id} value={rateName.name}>
                                        {rateName.name}
                                    </MenuItem>
                                ))}
                        </Select>
                    </FormControl>
                    <FormControl fullWidth margin='normal'>
                        <InputLabel>Status</InputLabel>
                        <Select
                            value={formData.status || 'Active'}
                            label='Status'
                            onChange={(e) => handleChange('status', e.target.value)}
                            size='small'
                        >
                            <MenuItem value='Active'>Active</MenuItem>
                            <MenuItem value='Inactive'>Inactive</MenuItem>
                        </Select>
                    </FormControl>
                </Box>
            </DialogContent>
            <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
                <Button onClick={handleClose} sx={{ width: { xs: '100%', sm: 'auto' } }}>Cancel</Button>
                <Button onClick={handleSubmit} variant='contained' disabled={isPending} sx={{ width: { xs: '100%', sm: 'auto' } }}>
                    {isPending ? 'Saving...' : 'Save Changes'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default EditShop;

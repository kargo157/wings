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
import type { Shop, ShopInput, ShopInputStatus } from '../../api/generated/models';

interface EditShopProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    shop: Shop;
}

const EditShop: FC<EditShopProps> = ({ open, onClose, onSuccess, shop }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    // Initialize with partial data if needed, or default values
    const [formData, setFormData] = useState<ShopInput>({
        code: shop.code || '',
        name: shop.name || '',
        owner: shop.owner || '',
        discountPrice: shop.discountPrice ?? 0,
        phoneNumber: shop.phoneNumber || '',
        location: shop.location || '',
        zone: shop.zone || '',
        city: shop.city || '',
        district: shop.district || '',
        state: shop.state || '',
        pin_code: shop.pin_code || '',
        country: shop.country || 'India',
        status: shop.status as ShopInputStatus || 'Active',
        additionalPrice: shop.additionalPrice ?? 0,
        choosePrice: shop.choosePrice || undefined,
    });
    const [errors, setErrors] = useState<Partial<Record<keyof ShopInput, string>>>({});
    const { mutate: updateShop, isPending, error: apiError } = usePutApiShopsId();

    useEffect(() => {
        if (shop) {
            setFormData({
                code: shop.code || '',
                name: shop.name || '',
                owner: shop.owner || '',
                discountPrice: shop.discountPrice ?? 0,
                phoneNumber: shop.phoneNumber || '',
                location: shop.location || '',
                zone: shop.zone || '',
                city: shop.city || '',
                district: shop.district || '',
                state: shop.state || '',
                pin_code: shop.pin_code || '',
                country: shop.country || 'India',
                status: (shop.status as ShopInputStatus) || 'Active',
                additionalPrice: shop.additionalPrice ?? 0,
                choosePrice: shop.choosePrice || undefined,
            });
        }
    }, [shop]);

    const validateForm = () => {
        const newErrors: Partial<Record<keyof Shop, string>> = {};

        if (!formData.code) {
            newErrors.code = 'Code is required';
        }
        // Uniqueness handled by backend/API
        if (!formData.name) {
            newErrors.name = 'Name is required';
        }
        if ((formData.discountPrice ?? 0) < 0) {
            newErrors.discountPrice = 'Discount price cannot be negative';
        }
        if ((formData.additionalPrice ?? 0) < 0) {
            newErrors.additionalPrice = 'Additional price cannot be negative';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (validateForm() && shop.id) {
            updateShop({ id: shop.id, data: formData }, {
                onSuccess: () => {
                    onSuccess();
                },
            });
        }
    };

    const handleClose = () => {
        setFormData({
            code: shop.code || '',
            name: shop.name || '',
            owner: shop.owner || '',
            discountPrice: shop.discountPrice ?? 0,
            phoneNumber: shop.phoneNumber || '',
            location: shop.location || '',
            zone: shop.zone || '',
            city: shop.city || '',
            district: shop.district || '',
            state: shop.state || '',
            pin_code: shop.pin_code || '',
            country: shop.country || 'India',
            status: shop.status as ShopInputStatus || 'Active',
            additionalPrice: shop.additionalPrice ?? 0,
            choosePrice: shop.choosePrice || undefined,
        });
        setErrors({});
        onClose();
    };

    const handleChange = (field: keyof ShopInput, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const handleDiscountPriceChange = (value: string) => {
        const parsed = value === '' ? 0 : Number(value);
        setFormData(prev => ({ ...prev, discountPrice: Number.isNaN(parsed) ? 0 : parsed }));
        if (errors.discountPrice) {
            setErrors(prev => ({ ...prev, discountPrice: '' }));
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
                    <TextField
                        fullWidth
                        label='Code'
                        size='small'
                        value={formData.code}
                        onChange={(e) => handleChange('code', e.target.value)}
                        error={!!errors.code}
                        helperText={errors.code}
                        margin='normal'
                    />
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
                    <TextField
                        fullWidth
                        label='Phone Number'
                        size='small'
                        value={formData.phoneNumber || ''}
                        onChange={(e) => handleChange('phoneNumber', e.target.value)}
                        error={!!errors.phoneNumber}
                        helperText={errors.phoneNumber}
                        margin='normal'
                    />
                    <TextField
                        fullWidth
                        label='Location'
                        size='small'
                        value={formData.location || ''}
                        onChange={(e) => handleChange('location', e.target.value)}
                        error={!!errors.location}
                        helperText={errors.location}
                        margin='normal'
                    />
                    <TextField
                        fullWidth
                        label='Zone'
                        size='small'
                        value={formData.zone || ''}
                        onChange={(e) => handleChange('zone', e.target.value)}
                        margin='normal'
                    />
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
                    <TextField
                        fullWidth
                        type='number'
                        label='Discount Price'
                        size='small'
                        value={formData.discountPrice ?? 0}
                        onChange={(e) => handleDiscountPriceChange(e.target.value)}
                        error={!!errors.discountPrice}
                        helperText={errors.discountPrice}
                        margin='normal'
                        inputProps={{ min: 0, step: '0.01' }}
                    />
                    <TextField
                        fullWidth
                        type='number'
                        label='Additional Price'
                        size='small'
                        value={formData.additionalPrice ?? 0}
                        onChange={(e) => {
                            const parsed = e.target.value === '' ? 0 : Number(e.target.value);
                            setFormData(prev => ({ ...prev, additionalPrice: Number.isNaN(parsed) ? 0 : parsed }));
                            if (errors.additionalPrice) {
                                setErrors(prev => ({ ...prev, additionalPrice: '' }));
                            }
                        }}
                        error={!!errors.additionalPrice}
                        helperText={errors.additionalPrice}
                        margin='normal'
                        inputProps={{ min: 0, step: '0.01' }}
                    />
                    <FormControl fullWidth margin='normal'>
                        <InputLabel>Choose Price</InputLabel>
                        <Select
                            value={formData.choosePrice || ''}
                            label='Choose Price'
                            onChange={(e) => handleChange('choosePrice', e.target.value)}
                            size='small'
                        >
                            <MenuItem value=''>
                                <em>None</em>
                            </MenuItem>
                            <MenuItem value='CTBTA'>CTBTA</MenuItem>
                            <MenuItem value='CPWA'>CPWA</MenuItem>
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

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
    // Initialize with partial data if needed, or default values
    const [formData, setFormData] = useState<ShopInput>({
        code: shop.code || '',
        name: shop.name || '',
        owner: shop.owner || '',
        discountPrice: shop.discountPrice ?? 0,
        phoneNumber: shop.phoneNumber || '',
        location: shop.location || '',
        status: shop.status as ShopInputStatus || 'Active',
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
                status: (shop.status as ShopInputStatus) || 'Active',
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
        if (!formData.owner) {
            newErrors.owner = 'Owner is required';
        }
        if (!formData.phoneNumber) {
            newErrors.phoneNumber = 'Phone number is required';
        }
        if (!formData.location) {
            newErrors.location = 'Location is required';
        }
        if ((formData.discountPrice ?? 0) < 0) {
            newErrors.discountPrice = 'Discount price cannot be negative';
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
            status: shop.status as ShopInputStatus || 'Active',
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
        <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
            <DialogTitle>Edit Shop</DialogTitle>
            <DialogContent>
                {apiError && (
                    <Alert severity='error' sx={{ mb: 2 }}>
                        Failed to update shop: {apiError.message}
                    </Alert>
                )}
                <Box component='form' sx={{ pt: 2 }}>
                    <TextField
                        fullWidth
                        label='Code'
                        value={formData.code}
                        onChange={(e) => handleChange('code', e.target.value)}
                        error={!!errors.code}
                        helperText={errors.code}
                        margin='normal'
                    />
                    <TextField
                        fullWidth
                        label='Name'
                        value={formData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        error={!!errors.name}
                        helperText={errors.name}
                        margin='normal'
                    />
                    <TextField
                        fullWidth
                        label='Owner'
                        value={formData.owner}
                        onChange={(e) => handleChange('owner', e.target.value)}
                        error={!!errors.owner}
                        helperText={errors.owner}
                        margin='normal'
                    />
                    <TextField
                        fullWidth
                        label='Phone Number'
                        value={formData.phoneNumber}
                        onChange={(e) => handleChange('phoneNumber', e.target.value)}
                        error={!!errors.phoneNumber}
                        helperText={errors.phoneNumber}
                        margin='normal'
                    />
                    <TextField
                        fullWidth
                        type='number'
                        label='Discount Price'
                        value={formData.discountPrice ?? 0}
                        onChange={(e) => handleDiscountPriceChange(e.target.value)}
                        error={!!errors.discountPrice}
                        helperText={errors.discountPrice}
                        margin='normal'
                        inputProps={{ min: 0, step: '0.01' }}
                    />
                    <TextField
                        fullWidth
                        label='Location'
                        value={formData.location}
                        onChange={(e) => handleChange('location', e.target.value)}
                        error={!!errors.location}
                        helperText={errors.location}
                        margin='normal'
                    />
                    <FormControl fullWidth margin='normal'>
                        <InputLabel>Status</InputLabel>
                        <Select
                            value={formData.status || 'Active'}
                            label='Status'
                            onChange={(e) => handleChange('status', e.target.value)}
                        >
                            <MenuItem value='Active'>Active</MenuItem>
                            <MenuItem value='Inactive'>Inactive</MenuItem>
                        </Select>
                    </FormControl>
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose}>Cancel</Button>
                <Button onClick={handleSubmit} variant='contained' disabled={isPending}>
                    {isPending ? 'Saving...' : 'Save Changes'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default EditShop;

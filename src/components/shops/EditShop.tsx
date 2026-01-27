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
        phoneNumber: shop.phoneNumber || '',
        location: shop.location || '',
        status: shop.status as ShopInputStatus || 'Active',
        discountPrice: shop.discountPrice || 0,
    });
    const [errors, setErrors] = useState<Partial<Record<keyof ShopInput, string>>>({});
    const { mutate: updateShop, isPending, error: apiError } = usePutApiShopsId();

    useEffect(() => {
        if (shop) {
            setFormData({
                code: shop.code || '',
                name: shop.name || '',
                owner: shop.owner || '',
                phoneNumber: shop.phoneNumber || '',
                location: shop.location || '',
                status: (shop.status as ShopInputStatus) || 'Active',
                discountPrice: shop.discountPrice || 0,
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
            phoneNumber: shop.phoneNumber || '',
            location: shop.location || '',
            status: shop.status as ShopInputStatus || 'Active',
            discountPrice: shop.discountPrice || 0,
        });
        setErrors({});
        onClose();
    };

    const handleChange = (field: keyof ShopInput, value: string | number) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field as keyof ShopInput]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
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
                        label='Location'
                        value={formData.location}
                        onChange={(e) => handleChange('location', e.target.value)}
                        error={!!errors.location}
                        helperText={errors.location}
                        margin='normal'
                    />
                    <TextField
                        fullWidth
                        label='Discount Price (₹)'
                        type='number'
                        value={formData.discountPrice}
                        onChange={(e) => handleChange('discountPrice', parseFloat(e.target.value))}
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
import { type FC, useState } from 'react';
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
import { usePostApiShops } from '../../api/generated/shops/shops';
import { ShopInputStatus } from '../../api/generated/models';
import type { Shop, ShopInput } from '../../api/generated/models';

interface AddShopProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const initialShop: ShopInput = {
    code: '',
    name: '',
    owner: '',
    phoneNumber: '',
    location: '',
    status: ShopInputStatus.active,
};

const AddShop: FC<AddShopProps> = ({ open, onClose, onSuccess }) => {
    const [formData, setFormData] = useState<ShopInput>(initialShop);
    const [errors, setErrors] = useState<Partial<Record<keyof ShopInput, string>>>({});
    const { mutate: createShop, isPending, error: apiError } = usePostApiShops();

    const validateForm = () => {
        const newErrors: Partial<Record<keyof Shop, string>> = {};

        if (!formData.code) {
            newErrors.code = 'Code is required';
        }
        // Uniqueness check is now handled by backend/API
        if (!formData.name) { newErrors.name = 'Name is required'; }
        if (!formData.owner) { newErrors.owner = 'Owner is required'; }
        if (!formData.phoneNumber) { newErrors.phoneNumber = 'Phone number is required'; }
        if (!formData.location) { newErrors.location = 'Location is required'; }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (validateForm()) {
            createShop({ data: formData }, {
                onSuccess: () => {
                    setFormData(initialShop);
                    onSuccess();
                }
            });
        }
    };

    const handleClose = () => {
        setFormData(initialShop);
        setErrors({});
        onClose();
    };

    const handleChange = (field: keyof ShopInput, value: string) => {
        setFormData((prev: ShopInput) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev: Partial<Record<keyof ShopInput, string>>) => ({ ...prev, [field]: '' }));
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
            <DialogTitle>Add New Shop</DialogTitle>
            <DialogContent>
                {apiError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        Failed to create shop: {apiError.message}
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
                    <FormControl fullWidth margin='normal'>
                        <InputLabel>Status</InputLabel>
                        <Select
                            value={formData.status || ShopInputStatus.active}
                            label='Status'
                            onChange={(e) => handleChange('status', e.target.value)}
                        >
                            <MenuItem value={ShopInputStatus.active}>Active</MenuItem>
                            <MenuItem value={ShopInputStatus.inactive}>Inactive</MenuItem>
                            <MenuItem value={ShopInputStatus.suspended}>Suspended</MenuItem>
                        </Select>
                    </FormControl>
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose}>Cancel</Button>
                <Button onClick={handleSubmit} variant='contained' disabled={isPending}>
                    {isPending ? 'Adding...' : 'Add Shop'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AddShop;
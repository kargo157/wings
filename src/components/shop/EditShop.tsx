import React, { type FC } from 'react';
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
} from '@mui/material';
import type { Shop } from '../../types/shop';

interface EditShopProps {
    open: boolean;
    onClose: () => void;
    onEdit: (shop: Shop) => void;
    shop: Shop;
    existingCodes: string[];
}

const EditShop: FC<EditShopProps> = ({ open, onClose, onEdit, shop, existingCodes }): React.ReactElement => {
    const [formData, setFormData] = React.useState<Shop>(shop);
    const [errors, setErrors] = React.useState<Partial<Record<keyof Shop, string>>>({});

    React.useEffect(() => {
        setFormData(shop);
    }, [shop]);

    const validateForm = () => {
        const newErrors: Partial<Record<keyof Shop, string>> = {};

        if (!formData.code) {
            newErrors.code = 'Code is required';
        } else if (formData.code !== shop.code && existingCodes.includes(formData.code)) {
            newErrors.code = 'Code must be unique';
        }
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
        if (validateForm()) {
            onEdit(formData);
        }
    };

    const handleClose = () => {
        setFormData(shop);
        setErrors({});
        onClose();
    };

    const handleChange = (field: keyof Shop, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
            <DialogTitle>Edit Shop</DialogTitle>
            <DialogContent>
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
                            value={formData.status}
                            label='Status'
                            onChange={(e) => handleChange('status', e.target.value)}
                        >
                            <MenuItem value='active'>Active</MenuItem>
                            <MenuItem value='inactive'>Inactive</MenuItem>
                            <MenuItem value='suspended'>Suspended</MenuItem>
                            <MenuItem value='pending'>Pending</MenuItem>
                        </Select>
                    </FormControl>
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose}>Cancel</Button>
                <Button onClick={handleSubmit} variant='contained'>
                    Save Changes
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default EditShop;
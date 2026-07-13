import { type FC, useState } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Alert,
    useTheme,
    useMediaQuery,
} from '@mui/material';
import { usePostApiHenTypes } from '../../api/generated/hen-types/hen-types';
import type { HenTypeInput } from '../../api/generated/models';
import RateNamesList from './RateNamesList';

interface AddHenTypeProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const initialHenType: HenTypeInput = {
    code: '',
    name: '',
    description: '',
    tentativePrice: null,
    billingPrice: null,
    rates: ['Tentative Price', 'Billing Price'],
};

const AddHenType: FC<AddHenTypeProps> = ({ open, onClose, onSuccess }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [formData, setFormData] = useState<HenTypeInput>(initialHenType);
    const [errors, setErrors] = useState<Partial<Record<keyof HenTypeInput, string>>>({});
    const { mutate: createHenType, isPending, error: apiError } = usePostApiHenTypes();

    const validateForm = () => {
        const newErrors: Partial<Record<keyof HenTypeInput, string>> = {};
        if (!formData.code) { newErrors.code = 'Code is required'; }
        if (!formData.name) { newErrors.name = 'Name is required'; }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (validateForm()) {
            createHenType({ data: formData }, {
                onSuccess: () => {
                    setFormData(initialHenType);
                    onSuccess();
                },
            });
        }
    };

    const handleClose = () => {
        setFormData(initialHenType);
        setErrors({});
        onClose();
    };

    const handleChange = (field: keyof HenTypeInput, value: string | number | string[] | undefined) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: '' }));
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth={isMobile ? 'xs' : 'sm'} fullWidth>
            <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600 }}>Add New Hen Type</DialogTitle>
            <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                {apiError && (
                    <Alert severity='error' sx={{ mb: 2 }}>
                        Failed to create hen type: {apiError.message}
                    </Alert>
                )}
                <Box component='form' sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <TextField
                        fullWidth
                        label='Code'
                        value={formData.code}
                        onChange={(e) => handleChange('code', e.target.value)}
                        error={!!errors.code}
                        helperText={errors.code}
                        size='small'
                    />
                    <TextField
                        fullWidth
                        label='Name'
                        value={formData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        error={!!errors.name}
                        helperText={errors.name}
                        size='small'
                    />
                    <TextField
                        fullWidth
                        label='Description'
                        value={formData.description || ''}
                        onChange={(e) => handleChange('description', e.target.value)}
                        multiline
                        rows={2}
                        size='small'
                    />
                    <TextField
                        fullWidth
                        label='Tentative Price'
                        type='number'
                        inputProps={{ step: '0.01', min: '0' }}
                        value={formData.tentativePrice ?? ''}
                        onChange={(e) => handleChange('tentativePrice', e.target.value ? parseFloat(e.target.value) : null)}
                        helperText='Provisional or estimated price'
                        size='small'
                    />
                    <TextField
                        fullWidth
                        label='Billing Price'
                        type='number'
                        inputProps={{ step: '0.01', min: '0' }}
                        value={formData.billingPrice ?? ''}
                        onChange={(e) => handleChange('billingPrice', e.target.value ? parseFloat(e.target.value) : null)}
                        helperText='Actual price used for order billing'
                        size='small'
                    />
                    <RateNamesList
                        rates={formData.rates || ['Tentative Price']}
                        onRatesChange={(rates) => handleChange('rates', rates)}
                    />
                </Box>
            </DialogContent>
            <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
                <Button onClick={handleClose} sx={{ width: { xs: '100%', sm: 'auto' } }}>Cancel</Button>
                <Button onClick={handleSubmit} variant='contained' disabled={isPending} sx={{ width: { xs: '100%', sm: 'auto' } }}>
                    {isPending ? 'Adding...' : 'Add Hen Type'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AddHenType;

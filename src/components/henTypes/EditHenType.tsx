import { type FC, useState, useEffect } from 'react';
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
import { usePutApiHenTypesId } from '../../api/generated/hen-types/hen-types';
import type { HenType, HenTypeInput } from '../../api/generated/models';

interface EditHenTypeProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    henType: HenType;
}

const EditHenType: FC<EditHenTypeProps> = ({ open, onClose, onSuccess, henType }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [formData, setFormData] = useState<HenTypeInput>({
        code: henType.code || '',
        name: henType.name || '',
        description: henType.description || '',
        avgWeightPerHen: henType.avgWeightPerHen,
    });
    const [errors, setErrors] = useState<Partial<Record<keyof HenTypeInput, string>>>({});
    const { mutate: updateHenType, isPending, error: apiError } = usePutApiHenTypesId();

    useEffect(() => {
        if (henType) {
            setFormData({
                code: henType.code || '',
                name: henType.name || '',
                description: henType.description || '',
                avgWeightPerHen: henType.avgWeightPerHen,
            });
        }
    }, [henType]);

    const validateForm = () => {
        const newErrors: Partial<Record<keyof HenTypeInput, string>> = {};
        if (!formData.code) { newErrors.code = 'Code is required'; }
        if (!formData.name) { newErrors.name = 'Name is required'; }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (validateForm() && henType.id) {
            updateHenType({ id: henType.id, data: formData }, {
                onSuccess: () => {
                    onSuccess();
                },
            });
        }
    };

    const handleClose = () => {
        setFormData({
            code: henType.code || '',
            name: henType.name || '',
            description: henType.description || '',
            avgWeightPerHen: henType.avgWeightPerHen,
        });
        setErrors({});
        onClose();
    };

    const handleChange = (field: keyof HenTypeInput, value: string | number | undefined) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: '' }));
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth={isMobile ? 'xs' : 'sm'} fullWidth>
            <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600 }}>Edit Hen Type</DialogTitle>
            <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                {apiError && (
                    <Alert severity='error' sx={{ mb: 2 }}>
                        Failed to update hen type: {apiError.message}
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
                        label='Avg Weight Per Hen (kg)'
                        type='number'
                        value={formData.avgWeightPerHen || ''}
                        onChange={(e) => handleChange('avgWeightPerHen', e.target.value ? parseFloat(e.target.value) : undefined)}
                        inputProps={{ step: '0.01', min: '0' }}
                        size='small'
                    />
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

export default EditHenType;

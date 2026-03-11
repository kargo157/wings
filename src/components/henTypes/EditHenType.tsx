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
        <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
            <DialogTitle>Edit Hen Type</DialogTitle>
            <DialogContent>
                {apiError && (
                    <Alert severity='error' sx={{ mb: 2 }}>
                        Failed to update hen type: {apiError.message}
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
                        label='Description'
                        value={formData.description || ''}
                        onChange={(e) => handleChange('description', e.target.value)}
                        margin='normal'
                        multiline
                        rows={2}
                    />
                    <TextField
                        fullWidth
                        label='Avg Weight Per Hen (kg)'
                        type='number'
                        value={formData.avgWeightPerHen || ''}
                        onChange={(e) => handleChange('avgWeightPerHen', e.target.value ? parseFloat(e.target.value) : undefined)}
                        margin='normal'
                        inputProps={{ step: '0.01', min: '0' }}
                    />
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

export default EditHenType;

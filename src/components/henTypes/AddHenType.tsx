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
} from '@mui/material';
import { usePostApiHenTypes } from '../../api/generated/hen-types/hen-types';
import type { HenTypeInput } from '../../api/generated/models';

interface AddHenTypeProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const initialHenType: HenTypeInput = {
    code: '',
    name: '',
    description: '',
    avgWeightPerHen: undefined,
};

const AddHenType: FC<AddHenTypeProps> = ({ open, onClose, onSuccess }) => {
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

    const handleChange = (field: keyof HenTypeInput, value: string | number | undefined) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: '' }));
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
            <DialogTitle>Add New Hen Type</DialogTitle>
            <DialogContent>
                {apiError && (
                    <Alert severity='error' sx={{ mb: 2 }}>
                        Failed to create hen type: {apiError.message}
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
                    {isPending ? 'Adding...' : 'Add Hen Type'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AddHenType;

import { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Stack,
    Alert,
    useTheme,
    useMediaQuery,
} from '@mui/material';
import { AppDateTimePicker } from '../common/AppDatePickers';
import type { VehicleMaintenanceItem } from '../../api/generated/models';

interface QuickAddMaintenanceDialogProps {
    open: boolean;
    onClose: () => void;
    onAdd: (record: VehicleMaintenanceItem) => void;
    vehicleRegistration: string;
}

export default function QuickAddMaintenanceDialog({
    open,
    onClose,
    onAdd,
    vehicleRegistration,
}: QuickAddMaintenanceDialogProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [formData, setFormData] = useState<VehicleMaintenanceItem>({
        date: new Date().toISOString().slice(0, 16),
        price: 0,
        details: '',
    });
    const [validationError, setValidationError] = useState('');

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === 'price' ? (value === '' ? 0 : parseFloat(value)) : value,
        }));
        setValidationError(''); // Clear error on input change
    };

    const handleAdd = () => {
        // Validate fields
        if (!formData.date) {
            setValidationError('Please select a date and time');
            return;
        }
        if (formData.price === null || formData.price === undefined || formData.price < 0) {
            setValidationError('Please enter a valid price');
            return;
        }
        if (!formData.details || formData.details.trim() === '') {
            setValidationError('Please enter maintenance details');
            return;
        }

        onAdd(formData);
        setFormData({
            date: new Date().toISOString().slice(0, 16),
            price: 0,
            details: '',
        });
        setValidationError('');
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth={isMobile ? 'xs' : 'sm'} fullWidth>
            <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600, px: { xs: 2, sm: 3 } }}>Add Maintenance Record - {vehicleRegistration}</DialogTitle>
            <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                <Stack spacing={2} sx={{ mt: 2 }}>
                    {validationError && <Alert severity='error'>{validationError}</Alert>}

                    <AppDateTimePicker
                        fullWidth
                        label='Date & Time'
                        value={formData.date || ''}
                        size='small'
                        onChange={(value) => {
                            setFormData((prev) => ({ ...prev, date: value }));
                            setValidationError('');
                        }}
                        required
                    />
                    <TextField
                        fullWidth
                        label='Price (₹)'
                        name='price'
                        type='number'
                        value={formData.price}
                        onChange={handleInputChange}
                        inputProps={{ step: '0.01', min: '0' }}
                        required
                        size='small'
                    />
                    <TextField
                        fullWidth
                        label='Details'
                        name='details'
                        multiline
                        rows={3}
                        value={formData.details || ''}
                        onChange={handleInputChange}
                        placeholder='e.g., Oil change and filter replacement'
                        required
                        size='small'
                    />
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
                <Button onClick={onClose} sx={{ width: { xs: '100%', sm: 'auto' } }}>Cancel</Button>
                <Button onClick={handleAdd} variant='contained' color='primary' sx={{ width: { xs: '100%', sm: 'auto' } }}>
                    Add Record
                </Button>
            </DialogActions>
        </Dialog>
    );
}

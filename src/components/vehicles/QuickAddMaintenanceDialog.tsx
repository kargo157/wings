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
} from '@mui/material';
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
        <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
            <DialogTitle>Add Maintenance Record - {vehicleRegistration}</DialogTitle>
            <DialogContent>
                <Stack spacing={2} sx={{ mt: 2 }}>
                    {validationError && <Alert severity='error'>{validationError}</Alert>}
                    
                    <TextField
                        fullWidth
                        label='Date & Time'
                        name='date'
                        type='datetime-local'
                        value={formData.date || ''}
                        onChange={handleInputChange}
                        InputLabelProps={{ shrink: true }}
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
                    />
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={handleAdd} variant='contained' color='primary'>
                    Add Record
                </Button>
            </DialogActions>
        </Dialog>
    );
}

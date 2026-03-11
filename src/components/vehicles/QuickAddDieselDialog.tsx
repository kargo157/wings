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
import type { VehicleDieselItem } from '../../api/generated/models';

interface QuickAddDieselDialogProps {
    open: boolean;
    onClose: () => void;
    onAdd: (record: VehicleDieselItem) => void;
    vehicleRegistration: string;
}

export default function QuickAddDieselDialog({
    open,
    onClose,
    onAdd,
    vehicleRegistration,
}: QuickAddDieselDialogProps) {
    const [formData, setFormData] = useState<VehicleDieselItem>({
        date: new Date().toISOString().slice(0, 16),
        amount: 0,
    });
    const [validationError, setValidationError] = useState('');

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === 'amount' ? (value === '' ? 0 : parseFloat(value)) : value,
        }));
        setValidationError(''); // Clear error on input change
    };

    const handleAdd = () => {
        // Validate fields
        if (!formData.date) {
            setValidationError('Please select a date and time');
            return;
        }
        if (formData.amount === null || formData.amount === undefined || formData.amount <= 0) {
            setValidationError('Please enter a valid amount (greater than 0)');
            return;
        }

        onAdd(formData);
        setFormData({
            date: new Date().toISOString().slice(0, 16),
            amount: 0,
        });
        setValidationError('');
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
            <DialogTitle>Add Diesel Refill - {vehicleRegistration}</DialogTitle>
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
                        label='Amount (Liters)'
                        name='amount'
                        type='number'
                        value={formData.amount}
                        onChange={handleInputChange}
                        inputProps={{ step: '0.1', min: '0' }}
                        required
                    />
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={handleAdd} variant='contained' color='primary'>
                    Add Refill
                </Button>
            </DialogActions>
        </Dialog>
    );
}

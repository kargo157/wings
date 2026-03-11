import { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Stack,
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

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === 'amount' ? parseFloat(value) || 0 : value,
        }));
    };

    const handleAdd = () => {
        if (formData.date && formData.amount) {
            onAdd(formData);
            setFormData({
                date: new Date().toISOString().slice(0, 16),
                amount: 0,
            });
            onClose();
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
            <DialogTitle>Add Diesel Refill - {vehicleRegistration}</DialogTitle>
            <DialogContent>
                <Stack spacing={2} sx={{ mt: 2 }}>
                    <TextField
                        fullWidth
                        label='Date & Time'
                        name='date'
                        type='datetime-local'
                        value={formData.date || ''}
                        onChange={handleInputChange}
                        InputLabelProps={{ shrink: true }}
                    />
                    <TextField
                        fullWidth
                        label='Amount (Liters)'
                        name='amount'
                        type='number'
                        value={formData.amount || 0}
                        onChange={handleInputChange}
                        inputProps={{ step: '0.1', min: '0' }}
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

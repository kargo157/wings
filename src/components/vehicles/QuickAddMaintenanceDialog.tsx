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

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === 'price' ? parseFloat(value) || 0 : value,
        }));
    };

    const handleAdd = () => {
        if (formData.date && formData.price && formData.details) {
            onAdd(formData);
            setFormData({
                date: new Date().toISOString().slice(0, 16),
                price: 0,
                details: '',
            });
            onClose();
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
            <DialogTitle>Add Maintenance Record - {vehicleRegistration}</DialogTitle>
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
                        label='Price (₹)'
                        name='price'
                        type='number'
                        value={formData.price || 0}
                        onChange={handleInputChange}
                        inputProps={{ step: '0.01', min: '0' }}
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

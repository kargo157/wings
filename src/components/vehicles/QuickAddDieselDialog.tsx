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
    Box,
    Typography,
    useTheme,
    useMediaQuery,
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
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [formData, setFormData] = useState<VehicleDieselItem>({
        date: new Date().toISOString().slice(0, 16),
        amount: 0,
        amountPerLiter: undefined,
        vehicleKM: undefined,
    });
    const [validationError, setValidationError] = useState('');

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => {
            const updated = {
                ...prev,
                [name]:
                    name === 'amount' || name === 'amountPerLiter' || name === 'vehicleKM'
                        ? (value === '' ? undefined : parseFloat(value) || undefined)
                        : value,
            };

            // Log calculation preview during input
            if (name === 'amount' || name === 'vehicleKM') {
                const amount = (name === 'amount' ? parseFloat(value) : prev.amount) || 0;
                const km = (name === 'vehicleKM' ? parseFloat(value) : prev.vehicleKM) || 0;
                if (amount > 0 && km > 0) {
                    console.log(`📊 Input Preview: ${amount.toFixed(2)} L @ ${km} KM = ${(km / amount).toFixed(2)} km/L`);
                }
            }

            return updated;
        });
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
            amountPerLiter: undefined,
            vehicleKM: undefined,
        });
        setValidationError('');
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth={isMobile ? 'xs' : 'sm'} fullWidth>
            <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600, px: { xs: 2, sm: 3 } }}>
                Add Diesel Refill - {vehicleRegistration}
            </DialogTitle>
            <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                <Stack spacing={2} sx={{ mt: 2 }}>
                    {validationError && <Alert severity='error'>{validationError}</Alert>}

                    <TextField
                        fullWidth
                        label='Date & Time *'
                        name='date'
                        type='datetime-local'
                        value={formData.date || ''}
                        onChange={handleInputChange}
                        InputLabelProps={{ shrink: true }}
                        required
                        size='small'
                    />
                    <TextField
                        fullWidth
                        label='Amount (Liters) *'
                        name='amount'
                        type='number'
                        value={formData.amount || 0}
                        onChange={handleInputChange}
                        inputProps={{ step: '0.1', min: '0' }}
                        required
                        size='small'
                    />
                    <TextField
                        fullWidth
                        label='Price per Liter (₹/L)'
                        name='amountPerLiter'
                        type='number'
                        value={formData.amountPerLiter || ''}
                        onChange={handleInputChange}
                        inputProps={{ step: '0.5', min: '0' }}
                        placeholder='Optional'
                        size='small'
                    />
                    <TextField
                        fullWidth
                        label='Vehicle KM'
                        name='vehicleKM'
                        type='number'
                        value={formData.vehicleKM || ''}
                        onChange={handleInputChange}
                        inputProps={{ step: '1', min: '0' }}
                        placeholder='Optional'
                        size='small'
                    />

                    {/* Live Mileage Calculation Preview */}
                    {formData.amount && formData.vehicleKM && (
                        <Box
                            sx={{
                                p: 1.5,
                                bgcolor: 'rgba(76, 175, 80, 0.1)',
                                border: '1px solid rgba(76, 175, 80, 0.3)',
                                borderRadius: '8px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                            }}
                        >
                            <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                                📊 Live Calculation
                            </Typography>
                            <Typography variant='body2' sx={{ fontWeight: 600, color: 'success.main' }}>
                                {(formData.vehicleKM / formData.amount).toFixed(2)} km/L
                            </Typography>
                        </Box>
                    )}
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
                <Button onClick={onClose} sx={{ width: { xs: '100%', sm: 'auto' } }}>
                    Cancel
                </Button>
                <Button onClick={handleAdd} variant='contained' color='primary' sx={{ width: { xs: '100%', sm: 'auto' } }}>
                    Add Refill
                </Button>
            </DialogActions>
        </Dialog>
    );
}

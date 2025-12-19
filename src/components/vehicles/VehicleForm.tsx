import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Box,
    Stack,
} from '@mui/material';
import { v4 as uuidv4 } from 'uuid';
import type { Vehicle } from '../../types/vehicle';

interface VehicleFormProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (vehicle: Vehicle) => void;
    initialData?: Vehicle;
}

const emptyVehicle: Vehicle = {
    vehicleId: '',
    registrationNumber: '',
    vehicleType: 'truck',
    make: '',
    model: '',
    henCapacity: 0,
    status: 'pending',
};

export default function VehicleForm({ open, onClose, onSubmit, initialData }: VehicleFormProps) {
    const [formData, setFormData] = useState<Vehicle>(initialData || { ...emptyVehicle, vehicleId: uuidv4() });

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
            setFormData({ ...emptyVehicle, vehicleId: uuidv4() });
        }
    }, [initialData, open]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | { name?: string; value: unknown }>) => {
        const { name, value } = e.target as HTMLInputElement;
        setFormData((prev) => ({
            ...prev,
            [name]: name === 'henCapacity' ? Number(value) : value,
        }));
    };

    const handleSelectChange = (e: { target: { name?: string; value: unknown } }) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name as string]: value,
        }));
    };

    const handleSubmit = () => {
        onSubmit(formData);
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
            <DialogTitle>{initialData ? 'Edit Vehicle' : 'Add Vehicle'}</DialogTitle>
            <DialogContent>
                <Stack spacing={2} sx={{ mt: 2 }}>
                    <TextField
                        fullWidth
                        label='Registration Number'
                        name='registrationNumber'
                        value={formData.registrationNumber}
                        onChange={handleInputChange}
                        placeholder='e.g., TN-01-AB-1234'
                    />

                    <FormControl fullWidth>
                        <InputLabel>Vehicle Type</InputLabel>
                        <Select
                            name='vehicleType'
                            value={formData.vehicleType}
                            onChange={handleSelectChange}
                            label='Vehicle Type'
                        >
                            <MenuItem value='truck'>Truck</MenuItem>
                            <MenuItem value='van'>Van</MenuItem>
                            <MenuItem value='car'>Car</MenuItem>
                            <MenuItem value='trailer'>Trailer</MenuItem>
                        </Select>
                    </FormControl>

                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <TextField
                            fullWidth
                            label='Make'
                            name='make'
                            value={formData.make}
                            onChange={handleInputChange}
                            placeholder='e.g., Tata'
                        />
                        <TextField
                            fullWidth
                            label='Model'
                            name='model'
                            value={formData.model}
                            onChange={handleInputChange}
                            placeholder='e.g., 407'
                        />
                    </Box>

                    <TextField
                        fullWidth
                        label='Hen Capacity (units)'
                        name='henCapacity'
                        type='number'
                        value={formData.henCapacity}
                        onChange={handleInputChange}
                        inputProps={{ min: 0 }}
                    />

                    <FormControl fullWidth>
                        <InputLabel>Status</InputLabel>
                        <Select
                            name='status'
                            value={formData.status}
                            onChange={handleSelectChange}
                            label='Status'
                        >
                            <MenuItem value='active'>Active</MenuItem>
                            <MenuItem value='inactive'>Inactive</MenuItem>
                            <MenuItem value='suspended'>Suspended</MenuItem>
                            <MenuItem value='pending'>Pending</MenuItem>
                        </Select>
                    </FormControl>
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={handleSubmit} variant='contained' color='primary'>
                    {initialData ? 'Update' : 'Add'} Vehicle
                </Button>
            </DialogActions>
        </Dialog>
    );
}

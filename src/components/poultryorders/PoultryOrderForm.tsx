import { useEffect, useState, type FC } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Box,
    CircularProgress,
} from '@mui/material';
import type { PoultryOrder, PoultryOrderInput } from '../../api/generated/models';
import { useGetApiPoultryFarms } from '../../api/generated/poultry-farms/poultry-farms';
import { useGetApiVehicles } from '../../api/generated/vehicles/vehicles';
import { useGetApiUsers } from '../../api/generated/users/users';

interface PoultryOrderFormProps {
    open: boolean;
    poultryOrder: PoultryOrder | null;
    onClose: () => void;
    onSubmit: (order: PoultryOrderInput) => void;
    isSubmitting?: boolean;
}

const initialFormState: PoultryOrderInput = {
    poultryFarmId: 0,
    vehicleId: null,
    driverId: null,
    date: new Date().toISOString().split('T')[0],
    birds: 0,
    totalWeight: 0,
    deliveredWeight: null,
    tentativePrice: 0,
    billingPrice: 0,
};

const PoultryOrderForm: FC<PoultryOrderFormProps> = ({
    open,
    poultryOrder,
    onClose,
    onSubmit,
    isSubmitting = false,
}) => {
    const [formData, setFormData] = useState(initialFormState);
    const isEditMode = Boolean(poultryOrder);

    // Fetch poultry farms and vehicles for dropdowns
    const { data: poultryFarmsData, isLoading: isLoadingFarms } = useGetApiPoultryFarms();
    const { data: vehiclesData, isLoading: isLoadingVehicles } = useGetApiVehicles();
    const { data: usersData, isLoading: isLoadingUsers } = useGetApiUsers();

    const poultryFarms = poultryFarmsData?.data || [];
    const vehicles = vehiclesData?.data || [];
    const users = (usersData as any)?.data || [];
    const drivers = users.filter((u: any) => u.role?.toLowerCase() === 'driver');

    useEffect(() => {
        if (poultryOrder) {
            setFormData({
                poultryFarmId: poultryOrder.poultryFarmId || 0,
                vehicleId: poultryOrder.vehicleId || null,
                driverId: poultryOrder.driverId || null,
                date: poultryOrder.date ? new Date(poultryOrder.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                birds: poultryOrder.birds || 0,
                totalWeight: poultryOrder.totalWeight || 0,
                deliveredWeight: poultryOrder.deliveredWeight || null,
                tentativePrice: poultryOrder.tentativePrice || 0,
                billingPrice: poultryOrder.billingPrice || 0,
            });
        } else {
            setFormData(initialFormState);
        }
    }, [poultryOrder]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement> | { target: { name?: string; value: unknown } }) => {
        const { name, value } = e.target;
        if (name) {
            setFormData((prev) => ({
                ...prev,
                [name]: value,
            }));
        }
    };

    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (name) {
            const numValue = value === '' ? 0 : parseFloat(value);
            setFormData((prev) => ({
                ...prev,
                [name]: numValue,
            }));
        }
    };

    // Computed view-only: average bird weight
    const avgWeight =
        formData.birds && formData.birds > 0 && formData.totalWeight
            ? (formData.totalWeight / formData.birds).toFixed(2)
            : '';

    const isLoading = isLoadingFarms || isLoadingVehicles || isLoadingUsers;

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth='md'
            fullWidth
        >
            <form onSubmit={handleSubmit}>
                <DialogTitle>
                    {isEditMode ? 'Edit Poultry Order' : 'Add New Poultry Order'}
                </DialogTitle>
                <DialogContent>
                    {isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                            <CircularProgress />
                        </Box>
                    ) : (
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(2, 1fr)',
                                gap: 2,
                                py: 2,
                            }}
                        >
                            <FormControl fullWidth required>
                                <InputLabel id='poultryFarm-label'>Poultry Farm</InputLabel>
                                <Select
                                    labelId='poultryFarm-label'
                                    name='poultryFarmId'
                                    value={formData.poultryFarmId || ''}
                                    label='Poultry Farm'
                                    onChange={handleChange}
                                >
                                    <MenuItem value=''>
                                        <em>Select a farm</em>
                                    </MenuItem>
                                    {poultryFarms.map((farm) => (
                                        <MenuItem key={farm.id} value={farm.id}>
                                            {farm.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            <FormControl fullWidth required>
                                <InputLabel id='vehicle-label'>Vehicle</InputLabel>
                                <Select
                                    labelId='vehicle-label'
                                    name='vehicleId'
                                    value={formData.vehicleId || ''}
                                    label='Vehicle'
                                    onChange={handleChange}
                                    required
                                >
                                    <MenuItem value=''>
                                        <em>Select a vehicle</em>
                                    </MenuItem>
                                    {vehicles.map((vehicle) => (
                                        <MenuItem key={vehicle.id} value={vehicle.id}>
                                            {vehicle.registrationNumber} - {vehicle.vehicleType}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            <FormControl fullWidth required>
                                <InputLabel id='driver-label'>Driver</InputLabel>
                                <Select
                                    labelId='driver-label'
                                    name='driverId'
                                    value={formData.driverId || ''}
                                    label='Driver'
                                    onChange={handleChange}
                                >
                                    <MenuItem value=''>
                                        <em>Select a driver</em>
                                    </MenuItem>
                                    {drivers.map((driver: any) => (
                                        <MenuItem key={driver.id} value={driver.id}>
                                            {driver.firstName} {driver.lastName}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            <TextField
                                required
                                name='date'
                                label='Date'
                                type='date'
                                fullWidth
                                value={formData.date}
                                onChange={handleChange}
                                InputLabelProps={{
                                    shrink: true,
                                }}
                            />

                            <TextField
                                required
                                name='birds'
                                label='Number of Birds'
                                type='number'
                                fullWidth
                                value={formData.birds || ''}
                                onChange={handleNumberChange}
                                inputProps={{ min: 1 }}
                                helperText='Minimum: 1'
                            />

                            <TextField
                                required
                                name='totalWeight'
                                label='Total Weight (kg)'
                                type='number'
                                fullWidth
                                value={formData.totalWeight || ''}
                                onChange={handleNumberChange}
                                inputProps={{ min: 0.01, step: 0.01 }}
                                helperText='Minimum: 0.01 kg'
                            />

                            {/* Avg Bird Weight — computed, view only */}
                            <TextField
                                label='Avg Bird Weight (kg)'
                                type='number'
                                fullWidth
                                value={avgWeight}
                                slotProps={{ input: { readOnly: true } }}
                                helperText='Auto-calculated: Total Weight ÷ Birds'
                                sx={{ '& .MuiInputBase-input': { color: 'text.secondary' } }}
                            />

                            <TextField
                                required
                                name='tentativePrice'
                                label='Tentative Price (₹/kg)'
                                type='number'
                                fullWidth
                                value={formData.tentativePrice || ''}
                                onChange={handleNumberChange}
                                inputProps={{ min: 0, step: 0.01 }}
                                helperText='Price per kg'
                            />

                            <TextField
                                required
                                name='billingPrice'
                                label='Billing Price (₹/kg)'
                                type='number'
                                fullWidth
                                value={formData.billingPrice || ''}
                                onChange={handleNumberChange}
                                inputProps={{ min: 0, step: 0.01 }}
                                helperText='Final purchase price per kg'
                            />

                            {/* Delivered Weight — view only, populated from deliveries */}
                            {isEditMode && (
                                <TextField
                                    label='Delivered Weight (kg)'
                                    type='number'
                                    fullWidth
                                    value={formData.deliveredWeight ?? ''}
                                    slotProps={{ input: { readOnly: true } }}
                                    helperText='Auto-updated from delivery records'
                                    sx={{ '& .MuiInputBase-input': { color: 'text.secondary' } }}
                                />
                            )}
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose} disabled={isSubmitting}>Cancel</Button>
                    <Button
                        type='submit'
                        variant='contained'
                        color='primary'
                        disabled={isSubmitting || isLoading}
                    >
                        {isSubmitting ? 'Saving...' : isEditMode ? 'Save Changes' : 'Add Order'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default PoultryOrderForm;

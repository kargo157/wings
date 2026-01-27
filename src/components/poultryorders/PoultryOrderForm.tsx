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
    date: new Date().toISOString().split('T')[0],
    birds: 0,
    totalWeight: 0,
    deliveredWeight: null,
    tentativePrice: 0,
    billingPrice: 0,
    status: 'Created',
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

    const poultryFarms = poultryFarmsData?.data || [];
    const vehicles = vehiclesData?.data || [];

    useEffect(() => {
        if (poultryOrder) {
            setFormData({
                poultryFarmId: poultryOrder.poultryFarmId || 0,
                vehicleId: poultryOrder.vehicleId || null,
                date: poultryOrder.date ? new Date(poultryOrder.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                birds: poultryOrder.birds || 0,
                totalWeight: poultryOrder.totalWeight || 0,
                deliveredWeight: poultryOrder.deliveredWeight || null,
                tentativePrice: poultryOrder.tentativePrice || 0,
                billingPrice: poultryOrder.billingPrice || 0,
                status: (poultryOrder.status as any) || 'Created',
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

    const handleNullableNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (name) {
            const numValue = value === '' ? null : parseFloat(value);
            setFormData((prev) => ({
                ...prev,
                [name]: numValue,
            }));
        }
    };

    const isLoading = isLoadingFarms || isLoadingVehicles;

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

                            <FormControl fullWidth>
                                <InputLabel id='vehicle-label'>Vehicle (Optional)</InputLabel>
                                <Select
                                    labelId='vehicle-label'
                                    name='vehicleId'
                                    value={formData.vehicleId || ''}
                                    label='Vehicle (Optional)'
                                    onChange={handleChange}
                                >
                                    <MenuItem value=''>
                                        <em>None</em>
                                    </MenuItem>
                                    {vehicles.map((vehicle) => (
                                        <MenuItem key={vehicle.id} value={vehicle.id}>
                                            {vehicle.registrationNumber} - {vehicle.vehicleType}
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

                            <TextField
                                name='deliveredWeight'
                                label='Delivered Weight (kg)'
                                type='number'
                                fullWidth
                                value={formData.deliveredWeight || ''}
                                onChange={handleNullableNumberChange}
                                inputProps={{ min: 0.01, step: 0.01 }}
                                helperText='Optional - for sinkage calculation'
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
                                name='billingPrice'
                                label='Billing Price (₹/kg)'
                                type='number'
                                fullWidth
                                value={formData.billingPrice || ''}
                                onChange={handleNumberChange}
                                inputProps={{ min: 0, step: 0.01 }}
                                helperText='Optional - Final price per kg'
                            />
                            <FormControl fullWidth required>
                                <InputLabel id='status-label'>Status</InputLabel>
                                <Select
                                    labelId='status-label'
                                    name='status'
                                    value={formData.status || 'Created'}
                                    label='Status'
                                    onChange={handleChange}
                                >
                                    <MenuItem value='Created'>Created</MenuItem>
                                    <MenuItem value='Scheduled'>Scheduled</MenuItem>
                                    <MenuItem value='In Transit'>In Transit</MenuItem>
                                    <MenuItem value='Delivered'>Delivered</MenuItem>
                                    <MenuItem value='Settled'>Settled</MenuItem>
                                    <MenuItem value='Cancelled'>Cancelled</MenuItem>
                                </Select>
                            </FormControl>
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

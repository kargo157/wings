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
    useTheme,
    useMediaQuery,
} from '@mui/material';
import { AppDatePicker } from '../common/AppDatePickers';
import type { PoultryOrder, PoultryOrderInput } from '../../api/generated/models';
import { useGetApiPoultryFarms } from '../../api/generated/poultry-farms/poultry-farms';
import { useGetApiVehicles } from '../../api/generated/vehicles/vehicles';
import { useGetApiUsers } from '../../api/generated/users/users';
import { useGetApiHenTypes } from '../../api/generated/hen-types/hen-types';

// Extended type to include henTypeId until the openapi spec is regenerated
type PoultryOrderFormData = PoultryOrderInput & { henTypeId?: number | null };

interface PoultryOrderFormProps {
    open: boolean;
    poultryOrder: PoultryOrder | null;
    onClose: () => void;
    onSubmit: (order: PoultryOrderFormData) => void;
    isSubmitting?: boolean;
}

const initialFormState: PoultryOrderFormData = {
    poultryFarmId: 0,
    poultryFarmName: '',
    vehicleId: null,
    registrationNumber: '',
    driverId: null,
    driverName: '',
    henTypeId: null,
    henTypeName: '',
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
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [formData, setFormData] = useState<PoultryOrderFormData>(initialFormState);
    const isEditMode = Boolean(poultryOrder);

    // Fetch poultry farms, vehicles, users, and hen types for dropdowns
    const { data: poultryFarmsData, isLoading: isLoadingFarms } = useGetApiPoultryFarms();
    const { data: vehiclesData, isLoading: isLoadingVehicles } = useGetApiVehicles();
    const { data: usersData, isLoading: isLoadingUsers } = useGetApiUsers();
    const { data: henTypesData, isLoading: isLoadingHenTypes } = useGetApiHenTypes();

    const poultryFarms = poultryFarmsData?.data || [];
    const vehicles = vehiclesData?.data || [];
    const users = (usersData as any)?.data || [];
    const drivers = users.filter((u: any) => u.role?.toLowerCase() === 'driver');
    const henTypes = (henTypesData as any)?.data || [];

    useEffect(() => {
        if (poultryOrder) {
            setFormData({
                poultryFarmId: poultryOrder.poultryFarmId || 0,
                poultryFarmName: (poultryOrder as any).poultryFarmName || '',
                vehicleId: poultryOrder.vehicleId || null,
                registrationNumber: (poultryOrder as any).registrationNumber || '',
                driverId: poultryOrder.driverId || null,
                driverName: (poultryOrder as any).driverName || '',
                henTypeId: (poultryOrder as any).henTypeId || null,
                henTypeName: (poultryOrder as any).henTypeName || '',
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
            const updatedData: any = {
                ...formData,
                [name]: value,
            };

            // Auto-populate name fields when IDs are selected
            if (name === 'poultryFarmId') {
                const farm = poultryFarms.find(f => f.id === value);
                updatedData.poultryFarmName = farm?.name || '';
            } else if (name === 'vehicleId') {
                const vehicle = vehicles.find(v => v.id === value);
                updatedData.registrationNumber = vehicle?.registrationNumber || '';
            } else if (name === 'driverId') {
                const driver = drivers.find((d: any) => d.id === value);
                updatedData.driverName = driver ? `${driver.firstName} ${driver.lastName}`.trim() : '';
            } else if (name === 'henTypeId') {
                const henType = henTypes.find((ht: any) => ht.id === value);
                updatedData.henTypeName = henType?.name || '';
            }

            setFormData(updatedData);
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

    const isLoading = isLoadingFarms || isLoadingVehicles || isLoadingUsers || isLoadingHenTypes;

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth={isMobile ? 'xs' : 'md'}
            fullWidth
        >
            <form onSubmit={handleSubmit}>
                <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600, px: { xs: 2, sm: 3 } }}>
                    {isEditMode ? 'Edit Poultry Order' : 'Add New Poultry Order'}
                </DialogTitle>
                <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                    {isLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                            <CircularProgress />
                        </Box>
                    ) : (
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
                                gap: 2,
                                py: 2,
                            }}
                        >
                            {/* Row 1: Poultry Farm + Date */}
                            <FormControl fullWidth required>
                                <InputLabel id='poultryFarm-label'>Poultry Farm</InputLabel>
                                <Select
                                    labelId='poultryFarm-label'
                                    name='poultryFarmId'
                                    value={formData.poultryFarmId || ''}
                                    label='Poultry Farm'
                                    onChange={handleChange}
                                    size='small'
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

                            <AppDatePicker
                                required
                                label='Date'
                                fullWidth
                                value={formData.date}
                                onChange={(value) => setFormData((prev) => ({ ...prev, date: value }))}
                                size='small'
                            />

                            {/* Row 2: Vehicle + Driver */}
                            <FormControl fullWidth required>
                                <InputLabel id='vehicle-label'>Vehicle</InputLabel>
                                <Select
                                    labelId='vehicle-label'
                                    name='vehicleId'
                                    value={formData.vehicleId || ''}
                                    label='Vehicle'
                                    onChange={handleChange}
                                    required
                                    size='small'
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
                                    size='small'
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

                            {/* Row 3: Hen Type + Number of Birds */}
                            <FormControl fullWidth>
                                <InputLabel id='henType-label'>Hen Type</InputLabel>
                                <Select
                                    labelId='henType-label'
                                    name='henTypeId'
                                    value={formData.henTypeId || ''}
                                    label='Hen Type'
                                    onChange={handleChange}
                                    size='small'
                                >
                                    <MenuItem value=''>
                                        <em>Select a hen type</em>
                                    </MenuItem>
                                    {henTypes.map((ht: any) => (
                                        <MenuItem key={ht.id} value={ht.id}>
                                            {ht.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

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
                                size='small'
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
                                size='small'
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
                                size='small'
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
                                size='small'
                            />

                            <TextField
                                name='billingPrice'
                                label='Billing Price (₹/kg)'
                                type='number'
                                fullWidth
                                value={formData.billingPrice || ''}
                                onChange={handleNumberChange}
                                inputProps={{ min: 0, step: 0.01 }}
                                helperText='Final purchase price per kg'
                                size='small'
                            />

                        </Box>
                    )}
                </DialogContent>
                <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
                    <Button onClick={onClose} disabled={isSubmitting} sx={{ width: { xs: '100%', sm: 'auto' } }}>Cancel</Button>
                    <Button
                        type='submit'
                        variant='contained'
                        color='primary'
                        disabled={isSubmitting || isLoading}
                        sx={{ width: { xs: '100%', sm: 'auto' } }}
                    >
                        {isSubmitting ? 'Saving...' : isEditMode ? 'Save Changes' : 'Add Order'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default PoultryOrderForm;

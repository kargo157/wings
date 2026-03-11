import { useState, useEffect } from 'react';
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
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Typography,
    Paper,
    type SelectChangeEvent,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import type { Vehicle, VehicleMaintenanceItem, VehicleDieselItem } from '../../api/generated/models';
import MaintenanceTable from './MaintenanceTable';
import DieselRefillTable from './DieselRefillTable';

interface VehicleFormProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (vehicle: Vehicle) => void;
    initialData?: Vehicle;
}

const emptyVehicle: Vehicle = {
    registrationNumber: '',
    vehicleType: 'truck',
    make: '',
    model: '',
    henCapacity: 0,
    status: 'Active',
    maintenance: [],
    serviceDate: undefined,
    avgMileage: undefined,
    diesel: [],
};

export default function VehicleForm({ open, onClose, onSubmit, initialData }: VehicleFormProps) {
    const [formData, setFormData] = useState<Vehicle>(initialData || emptyVehicle);

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
            setFormData(emptyVehicle);
        }
    }, [initialData, open]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]:
                name === 'henCapacity'
                    ? Number(value)
                    : name === 'avgMileage'
                      ? parseFloat(value) || undefined
                      : name === 'serviceDate'
                        ? value || undefined
                        : value,
        }));
    };

    const handleSelectChange = (e: SelectChangeEvent) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleMaintenanceChange = (maintenance: VehicleMaintenanceItem[]) => {
        setFormData((prev) => ({
            ...prev,
            maintenance,
        }));
    };

    const handleDieselChange = (diesel: VehicleDieselItem[]) => {
        setFormData((prev) => ({
            ...prev,
            diesel,
        }));
    };

    const handleSubmit = () => {
        onSubmit(formData);
        onClose();
    };

    const formatServiceDate = () => {
        if (!formData.serviceDate) return '';
        const date = new Date(formData.serviceDate);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    // Calculate totals
    const maintenanceTotalCost = (formData.maintenance || []).reduce((sum, record) => sum + (record.price || 0), 0);
    const dieselTotalLiters = (formData.diesel || []).reduce((sum, record) => sum + (record.amount || 0), 0);
    const dieselEstimatedCost = dieselTotalLiters * 100;
    const grandTotal = maintenanceTotalCost + dieselEstimatedCost;

    return (
        <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
            <DialogTitle>{initialData ? 'Edit Vehicle' : 'Add Vehicle'}</DialogTitle>
            <DialogContent sx={{ maxHeight: '85vh', overflowY: 'auto' }}>
                <Stack spacing={2} sx={{ mt: 2 }}>
                    {/* Basic Information */}
                    <Box>
                        <Typography variant='subtitle2' sx={{ fontWeight: 600, mb: 1.5, color: 'text.primary' }}>
                            Basic Information
                        </Typography>
                        <Stack spacing={2}>
                            <TextField
                                fullWidth
                                label='Registration Number'
                                name='registrationNumber'
                                value={formData.registrationNumber || ''}
                                onChange={handleInputChange}
                                placeholder='e.g., TN-01-AB-1234'
                            />

                            <FormControl fullWidth>
                                <InputLabel>Vehicle Type</InputLabel>
                                <Select
                                    name='vehicleType'
                                    value={formData.vehicleType || 'truck'}
                                    onChange={handleSelectChange}
                                    label='Vehicle Type'
                                >
                                    <MenuItem value='truck'>Truck</MenuItem>
                                    <MenuItem value='van'>Van</MenuItem>
                                    <MenuItem value='pickup'>Pickup</MenuItem>
                                </Select>
                            </FormControl>

                            <Box sx={{ display: 'flex', gap: 2 }}>
                                <TextField
                                    fullWidth
                                    label='Make'
                                    name='make'
                                    value={formData.make || ''}
                                    onChange={handleInputChange}
                                    placeholder='e.g., Tata'
                                />
                                <TextField
                                    fullWidth
                                    label='Model'
                                    name='model'
                                    value={formData.model || ''}
                                    onChange={handleInputChange}
                                    placeholder='e.g., 407'
                                />
                            </Box>

                            <Box sx={{ display: 'flex', gap: 2 }}>
                                <TextField
                                    fullWidth
                                    label='Year'
                                    name='year'
                                    type='number'
                                    value={formData.year || ''}
                                    onChange={handleInputChange}
                                    inputProps={{ min: 1900, max: new Date().getFullYear() + 1 }}
                                />
                                <TextField
                                    fullWidth
                                    label='Hen Capacity (units)'
                                    name='henCapacity'
                                    type='number'
                                    value={formData.henCapacity || 0}
                                    onChange={handleInputChange}
                                    inputProps={{ min: 0 }}
                                />
                            </Box>

                            <FormControl fullWidth>
                                <InputLabel>Status</InputLabel>
                                <Select
                                    name='status'
                                    value={formData.status || 'Active'}
                                    onChange={handleSelectChange}
                                    label='Status'
                                >
                                    <MenuItem value='Active'>Active</MenuItem>
                                    <MenuItem value='Inactive'>Inactive</MenuItem>
                                    <MenuItem value='Maintenance'>Maintenance</MenuItem>
                                </Select>
                            </FormControl>
                        </Stack>
                    </Box>

                    {/* Maintenance & Service Information */}
                    <Accordion defaultExpanded={initialData ? true : false}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant='subtitle2' sx={{ fontWeight: 600 }}>
                                🔧 Maintenance & Service
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Stack spacing={2} sx={{ width: '100%' }}>
                                <TextField
                                    fullWidth
                                    label='Next Service Date'
                                    name='serviceDate'
                                    type='date'
                                    value={formatServiceDate()}
                                    onChange={handleInputChange}
                                    InputLabelProps={{ shrink: true }}
                                />

                                <TextField
                                    fullWidth
                                    label='Average Mileage (km/L)'
                                    name='avgMileage'
                                    type='number'
                                    value={formData.avgMileage || ''}
                                    onChange={handleInputChange}
                                    inputProps={{ step: '0.1', min: '0' }}
                                />

                                <Box sx={{ mt: 2 }}>
                                    <MaintenanceTable
                                        records={formData.maintenance || []}
                                        onRecordsChange={handleMaintenanceChange}
                                    />
                                </Box>

                                {/* Maintenance Cost */}
                                {(formData.maintenance || []).length > 0 && (
                                    <Paper
                                        variant='outlined'
                                        sx={{
                                            p: 1.5,
                                            backgroundColor: '#f5f5f5',
                                            border: '1px solid #e0e0e0',
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography variant='body2' sx={{ fontWeight: 600 }}>
                                                Total Maintenance Cost
                                            </Typography>
                                            <Typography variant='body2' sx={{ fontWeight: 700, color: '#d32f2f' }}>
                                                ₹{maintenanceTotalCost.toFixed(2)}
                                            </Typography>
                                        </Box>
                                    </Paper>
                                )}
                            </Stack>
                        </AccordionDetails>
                    </Accordion>

                    {/* Fuel Information */}
                    <Accordion defaultExpanded={initialData ? true : false}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant='subtitle2' sx={{ fontWeight: 600 }}>
                                ⛽ Fuel Management
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Box sx={{ width: '100%' }}>
                                <DieselRefillTable
                                    records={formData.diesel || []}
                                    onRecordsChange={handleDieselChange}
                                />
                            </Box>
                        </AccordionDetails>
                    </Accordion>

                    {/* Cost Summary */}
                    {(maintenanceTotalCost > 0 || dieselEstimatedCost > 0) && (
                        <Paper
                            sx={{
                                p: 2,
                                backgroundColor: '#f0f4ff',
                                border: '2px solid #1976d2',
                            }}
                        >
                            <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1.5 }}>
                                💰 Cost Summary
                            </Typography>
                            <Stack spacing={1.5}>
                                <Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                        <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                                            Maintenance
                                        </Typography>
                                        <Typography variant='subtitle2' sx={{ fontWeight: 700, color: '#d32f2f' }}>
                                            ₹{maintenanceTotalCost.toFixed(2)}
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                                            Diesel Fuel (Est. ₹100/L)
                                        </Typography>
                                        <Typography variant='subtitle2' sx={{ fontWeight: 700, color: '#d32f2f' }}>
                                            ₹{dieselEstimatedCost.toFixed(2)}
                                        </Typography>
                                    </Box>
                                </Box>
                                <Box sx={{ borderTop: '2px solid #1976d2', pt: 1 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Typography variant='body2' sx={{ fontWeight: 700 }}>
                                            Grand Total
                                        </Typography>
                                        <Typography variant='h6' sx={{ fontWeight: 700, color: '#1976d2' }}>
                                            ₹{grandTotal.toFixed(2)}
                                        </Typography>
                                    </Box>
                                </Box>
                            </Stack>
                        </Paper>
                    )}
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

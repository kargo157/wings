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
    useTheme,
    useMediaQuery,
    IconButton,
    Chip,
    type SelectChangeEvent,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import BuildIcon from '@mui/icons-material/Build';
import GasMeterIcon from '@mui/icons-material/GasMeter';
import ShieldIcon from '@mui/icons-material/Shield';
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
    henCapacity: 0,
    status: 'Active',
    maintenance: [],
    serviceDate: undefined,
    diesel: [],
    insuranceDate: undefined,
    fcDueDate: undefined,
    taxDate: undefined,
    permitDate: undefined,
    pollutionDate: undefined,
    permitByState: undefined,
};

const INDIAN_STATES = [
    'AP', 'AR', 'AS', 'BR', 'CG', 'CH', 'CT', 'DL', 'GA', 'GJ', 'HR', 'HP', 'JK', 'JH',
    'KA', 'KL', 'MP', 'MH', 'MN', 'ML', 'MZ', 'OD', 'OR', 'PB', 'RJ', 'SK', 'TN', 'TR', 'UP', 'UT', 'WB'
];

export default function VehicleForm({ open, onClose, onSubmit, initialData }: VehicleFormProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [formData, setFormData] = useState<Vehicle>(initialData || emptyVehicle);
    const [selectedState, setSelectedState] = useState('');
    const [permitDate, setPermitDate] = useState('');

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
            setFormData(emptyVehicle);
        }
    }, [initialData, open]);

    const dateFields = ['serviceDate', 'insuranceDate', 'fcDueDate', 'taxDate', 'permitDate', 'pollutionDate'];

    // Format registration number: TN-20-TY-5171
    const formatRegistrationNumber = (input: string): string => {
        const cleaned = input.toUpperCase().replace(/[^A-Z0-9]/g, '');

        if (cleaned.length === 0) return '';
        if (cleaned.length <= 2) return cleaned;
        if (cleaned.length <= 4) return `${cleaned.substring(0, 2)}-${cleaned.substring(2)}`;
        if (cleaned.length <= 6) return `${cleaned.substring(0, 2)}-${cleaned.substring(2, 4)}-${cleaned.substring(4)}`;
        return `${cleaned.substring(0, 2)}-${cleaned.substring(2, 4)}-${cleaned.substring(4, 6)}-${cleaned.substring(6, 10)}`;
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        let finalValue = value;

        // Auto-format registration number
        if (name === 'registrationNumber') {
            finalValue = formatRegistrationNumber(value);
        }

        setFormData((prev) => ({
            ...prev,
            [name]:
                name === 'henCapacity'
                    ? Number(finalValue)
                    : name === 'avgMileage'
                      ? parseFloat(finalValue) || undefined
                      : dateFields.includes(name)
                        ? finalValue || undefined
                        : finalValue,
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

    const handleAddPermitState = () => {
        if (!selectedState || !permitDate) return;

        const permitByState = formData.permitByState ? JSON.parse(formData.permitByState) : {};
        permitByState[selectedState] = permitDate;

        setFormData((prev) => ({
            ...prev,
            permitByState: JSON.stringify(permitByState),
        }));

        setSelectedState('');
        setPermitDate('');
    };

    const handleRemovePermitState = (state: string) => {
        const permitByState = formData.permitByState ? JSON.parse(formData.permitByState) : {};
        delete permitByState[state];

        setFormData((prev) => ({
            ...prev,
            permitByState: Object.keys(permitByState).length > 0 ? JSON.stringify(permitByState) : undefined,
        }));
    };

    const getPermitByStateObj = () => {
        if (!formData.permitByState) return {};
        try {
            return JSON.parse(formData.permitByState);
        } catch {
            return {};
        }
    };

    const handleSubmit = () => {
        onSubmit(formData);
        onClose();
    };

    const formatDateToInput = (dateValue?: string | null): string => {
        if (!dateValue) {return '';}
        const date = new Date(dateValue);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    // Calculate maintenance total cost
    const maintenanceTotalCost = (formData.maintenance || []).reduce((sum, record) => sum + (record.price || 0), 0);
    // Calculate total diesel amount
    const dieselTotalAmount = (formData.diesel || []).reduce((sum, record) => sum + (record.amount || 0), 0);

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth={isMobile ? 'xs' : 'sm'}
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: '24px',
                    bgcolor: theme.palette.mode === 'dark' ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.9)',
                    backdropFilter: 'blur(16px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    backgroundImage: 'none',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                },
            }}
        >
            <DialogTitle sx={{ px: { xs: 2, sm: 3 }, py: { xs: 2, sm: 3 }, pb: { xs: 1.5, sm: 2 } }}>
                <Typography variant='h5' sx={{ fontWeight: 900, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1.5, fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                    <Box component='span' sx={{ fontSize: '1.2em' }}>{initialData ? '📝' : '🚛'}</Box>
                    {initialData ? 'Edit Vehicle' : 'Add New Vehicle'}
                </Typography>
            </DialogTitle>
            <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: { xs: 1.5, sm: 3 }, pb: { xs: 1, sm: 1 }, maxHeight: { xs: '70vh', sm: '80vh' } }}>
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

                            <TextField
                                fullWidth
                                label='Make'
                                name='make'
                                value={formData.make || ''}
                                onChange={handleInputChange}
                                placeholder='e.g., Tata'
                            />

                            <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                                <TextField
                                    fullWidth
                                    label='Purchase Year'
                                    name='purchaseYear'
                                    type='number'
                                    value={formData.purchaseYear || ''}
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
                    <Accordion 
                        defaultExpanded={initialData ? true : false}
                        sx={{
                            bgcolor: 'rgba(255, 255, 255, 0.03)',
                            borderRadius: '16px !important',
                            border: '1px solid rgba(255, 255, 255, 0.05)',
                            '&:before': { display: 'none' },
                            overflow: 'hidden',
                        }}
                    >
                        <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'primary.main' }} />}>
                            <Typography variant='subtitle2' sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <BuildIcon sx={{ fontSize: 18, color: 'primary.main' }} /> Maintenance & Service
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ pt: 2 }}>
                            <Stack spacing={2} sx={{ width: '100%' }}>
                                <TextField
                                    fullWidth
                                    label='Next Service Date'
                                    name='serviceDate'
                                    type='date'
                                    value={formatDateToInput(formData.serviceDate)}
                                    onChange={handleInputChange}
                                    InputLabelProps={{ shrink: true }}
                                />

                                <Box sx={{ mt: 2 }}>
                                    <MaintenanceTable
                                        records={formData.maintenance || []}
                                        onRecordsChange={handleMaintenanceChange}
                                    />
                                </Box>

                                {/* Maintenance Cost Summary */}
                                {(formData.maintenance || []).length > 0 && (
                                    <Paper
                                        variant='outlined'
                                        sx={{
                                            p: 1.5,
                                            backgroundColor: 'rgba(0, 0, 0, 0.3)',
                                            border: '1px solid rgba(255, 255, 255, 0.12)',
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography variant='body2' sx={{ fontWeight: 600 }}>
                                                Total Maintenance Cost
                                            </Typography>
                                            <Typography variant='body2' sx={{ fontWeight: 700, color: '#ff6b6b' }}>
                                                ₹{maintenanceTotalCost.toFixed(2)}
                                            </Typography>
                                        </Box>
                                    </Paper>
                                )}
                            </Stack>
                        </AccordionDetails>
                    </Accordion>

                    {/* Fuel Information */}
                    <Accordion 
                        defaultExpanded={initialData ? true : false}
                        sx={{
                            bgcolor: 'rgba(255, 255, 255, 0.03)',
                            borderRadius: '16px !important',
                            border: '1px solid rgba(255, 255, 255, 0.05)',
                            '&:before': { display: 'none' },
                            overflow: 'hidden',
                        }}
                    >
                        <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'primary.main' }} />}>
                            <Typography variant='subtitle2' sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <GasMeterIcon sx={{ fontSize: 18, color: 'primary.main' }} /> Fuel Management
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ pt: 2 }}>
                            <Box sx={{ width: '100%' }}>
                                <DieselRefillTable
                                    records={formData.diesel || []}
                                    onRecordsChange={handleDieselChange}
                                />
                            </Box>
                        </AccordionDetails>
                    </Accordion>

                    {/* Compliance Dates */}
                    <Accordion
                        defaultExpanded={initialData ? true : false}
                        sx={{
                            bgcolor: 'rgba(255, 255, 255, 0.03)',
                            borderRadius: '16px !important',
                            border: '1px solid rgba(255, 255, 255, 0.05)',
                            '&:before': { display: 'none' },
                            overflow: 'hidden',
                        }}
                    >
                        <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'primary.main' }} />}>
                            <Typography variant='subtitle2' sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <ShieldIcon sx={{ fontSize: 18, color: 'primary.main' }} /> Compliance Dates
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ pt: 2 }}>
                            <Stack spacing={2}>
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <TextField
                                        fullWidth
                                        label='Insurance Expiry'
                                        name='insuranceDate'
                                        type='date'
                                        value={formatDateToInput(formData.insuranceDate)}
                                        onChange={handleInputChange}
                                        InputLabelProps={{ shrink: true }}
                                    />
                                    <TextField
                                        fullWidth
                                        label='FC Due Date'
                                        name='fcDueDate'
                                        type='date'
                                        value={formatDateToInput(formData.fcDueDate)}
                                        onChange={handleInputChange}
                                        InputLabelProps={{ shrink: true }}
                                    />
                                </Box>
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <TextField
                                        fullWidth
                                        label='Tax Due Date'
                                        name='taxDate'
                                        type='date'
                                        value={formatDateToInput(formData.taxDate)}
                                        onChange={handleInputChange}
                                        InputLabelProps={{ shrink: true }}
                                    />
                                </Box>

                                {/* Multi-State Permit Expiry */}
                                <Box sx={{ p: 2, bgcolor: 'rgba(99, 102, 241, 0.05)', borderRadius: '12px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                                    <Typography variant='subtitle2' sx={{ fontWeight: 600, mb: 2 }}>
                                        🗺️ Permit Expiry by State
                                    </Typography>

                                    {/* State Selection and Date Input */}
                                    <Stack spacing={2} sx={{ mb: 2 }}>
                                        <FormControl fullWidth>
                                            <InputLabel>Select State</InputLabel>
                                            <Select
                                                value={selectedState}
                                                onChange={(e) => setSelectedState(e.target.value)}
                                                label='Select State'
                                                size='small'
                                            >
                                                {INDIAN_STATES.map((state) => (
                                                    <MenuItem key={state} value={state} disabled={Object.keys(getPermitByStateObj()).includes(state)}>
                                                        {state}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>

                                        <Box sx={{ display: 'flex', gap: 1 }}>
                                            <TextField
                                                fullWidth
                                                label='Expiry Date'
                                                type='date'
                                                value={permitDate}
                                                onChange={(e) => setPermitDate(e.target.value)}
                                                InputLabelProps={{ shrink: true }}
                                                size='small'
                                            />
                                            <IconButton
                                                onClick={handleAddPermitState}
                                                disabled={!selectedState || !permitDate}
                                                color='primary'
                                                sx={{ minWidth: 'auto' }}
                                            >
                                                <AddIcon />
                                            </IconButton>
                                        </Box>
                                    </Stack>

                                    {/* Display Selected States */}
                                    {Object.keys(getPermitByStateObj()).length > 0 && (
                                        <Stack spacing={1}>
                                            <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 500 }}>
                                                Selected States:
                                            </Typography>
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                                {Object.entries(getPermitByStateObj()).map(([state, date]) => (
                                                    <Chip
                                                        key={state}
                                                        label={`${state}: ${formatDateToInput(date as string)}`}
                                                        onDelete={() => handleRemovePermitState(state)}
                                                        color='primary'
                                                        variant='outlined'
                                                        size='small'
                                                    />
                                                ))}
                                            </Box>
                                        </Stack>
                                    )}
                                </Box>
                                <TextField
                                    fullWidth
                                    label='Pollution (PUC) Due Date'
                                    name='pollutionDate'
                                    type='date'
                                    value={formatDateToInput(formData.pollutionDate)}
                                    onChange={handleInputChange}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Stack>
                        </AccordionDetails>
                    </Accordion>

                    {/* Summary Cards */}
                    {maintenanceTotalCost > 0 && (
                        <Paper
                            sx={{
                                p: 1.5,
                                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                                border: '1px solid rgba(255, 255, 255, 0.12)',
                            }}
                        >
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant='body2' sx={{ fontWeight: 600 }}>
                                    💰 Total Maintenance Cost
                                </Typography>
                                <Typography variant='subtitle1' sx={{ fontWeight: 700, color: '#66bb6a' }}>
                                    ₹{maintenanceTotalCost.toFixed(2)}
                                </Typography>
                            </Box>
                        </Paper>
                    )}

                    {dieselTotalAmount > 0 && (
                        <Paper
                            sx={{
                                p: 1.5,
                                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                                border: '1px solid rgba(255, 255, 255, 0.12)',
                            }}
                        >
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant='body2' sx={{ fontWeight: 600 }}>
                                    ⛽ Total Diesel
                                </Typography>
                                <Typography variant='subtitle1' sx={{ fontWeight: 700, color: '#66bb6a' }}>
                                    {dieselTotalAmount.toFixed(2)}
                                </Typography>
                            </Box>
                        </Paper>
                    )}
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: { xs: 2, sm: 3 }, pt: { xs: 1.5, sm: 1 }, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
                <Button
                    onClick={onClose}
                    sx={{
                        borderRadius: '12px',
                        textTransform: 'none',
                        fontWeight: 600,
                        px: { xs: 2, sm: 3 },
                        color: 'text.secondary',
                        width: { xs: '100%', sm: 'auto' },
                    }}
                >
                    Cancel
                </Button>
                <Button
                    onClick={handleSubmit}
                    variant='contained'
                    sx={{
                        borderRadius: '12px',
                        textTransform: 'none',
                        fontWeight: 700,
                        height: { xs: 40, sm: 44 },
                        px: { xs: 2, sm: 4 },
                        boxShadow: '0 4px 14px 0 rgba(99, 102, 241, 0.39)',
                        width: { xs: '100%', sm: 'auto' },
                    }}
                >
                    {initialData ? 'Update Vehicle' : 'Create Vehicle'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

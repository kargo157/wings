import { useEffect, useState, type FC } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Stack,
    Alert,
    ToggleButtonGroup,
    ToggleButton,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Box,
    Typography,
    InputAdornment,
    useTheme,
    useMediaQuery,
} from '@mui/material';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import BuildIcon from '@mui/icons-material/Build';
import { AppDateTimePicker } from '../common/AppDatePickers';
import type { Vehicle, VehicleDieselItem, VehicleMaintenanceItem } from '../../api/generated/models';
import { FUEL, MAINT, type EntryType } from './fuelMaintenanceShared';

interface LogEntryDialogProps {
    open: boolean;
    vehicles: Vehicle[];
    /** Preselect this vehicle (e.g. when a vehicle filter is active). */
    defaultVehicleId?: number | '';
    isSaving?: boolean;
    onClose: () => void;
    onSubmit: (vehicleId: number, type: EntryType, item: VehicleDieselItem | VehicleMaintenanceItem) => void;
}

const nowLocal = () => new Date().toISOString().slice(0, 16);

const LogEntryDialog: FC<LogEntryDialogProps> = ({ open, vehicles, defaultVehicleId = '', isSaving, onClose, onSubmit }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const [type, setType] = useState<EntryType>('Fuel');
    const [vehicleId, setVehicleId] = useState<number | ''>(defaultVehicleId);
    const [date, setDate] = useState<string>(nowLocal());
    const [amount, setAmount] = useState<string>('');
    const [perLiter, setPerLiter] = useState<string>('');
    const [vehicleKM, setVehicleKM] = useState<string>('');
    const [details, setDetails] = useState<string>('');
    const [errorMsg, setErrorMsg] = useState<string>('');

    // Reset to a clean slate whenever the dialog reopens.
    useEffect(() => {
        if (open) {
            setType('Fuel');
            setVehicleId(defaultVehicleId);
            setDate(nowLocal());
            setAmount('');
            setPerLiter('');
            setVehicleKM('');
            setDetails('');
            setErrorMsg('');
        }
    }, [open, defaultVehicleId]);

    const liters = Number(amount) > 0 && Number(perLiter) > 0 ? Number(amount) / Number(perLiter) : 0;

    const handleSubmit = () => {
        if (vehicleId === '') { setErrorMsg('Select a vehicle first.'); return; }
        if (!date) { setErrorMsg('Pick a date and time.'); return; }

        if (type === 'Fuel') {
            if (!(Number(amount) > 0)) { setErrorMsg('Enter the amount paid (greater than 0).'); return; }
            const item: VehicleDieselItem = {
                date,
                amount: Number(amount),
                amountPerLiter: perLiter === '' ? undefined : Number(perLiter),
                vehicleKM: vehicleKM === '' ? undefined : Number(vehicleKM),
            };
            onSubmit(vehicleId, 'Fuel', item);
        } else {
            if (Number(amount) < 0 || amount === '') { setErrorMsg('Enter the amount spent.'); return; }
            if (details.trim() === '') { setErrorMsg('Describe the work done.'); return; }
            const item: VehicleMaintenanceItem = { date, price: Number(amount), details: details.trim() };
            onSubmit(vehicleId, 'Maintenance', item);
        }
        onClose();
    };

    const accent = type === 'Fuel' ? FUEL : MAINT;

    return (
        <Dialog open={open} onClose={onClose} maxWidth={isMobile ? 'xs' : 'sm'} fullWidth PaperProps={{ sx: { borderTop: `3px solid ${accent}` } }}>
            <DialogTitle sx={{ fontSize: { xs: '1.15rem', sm: '1.4rem' }, fontWeight: 800, px: { xs: 2, sm: 3 }, display: 'flex', alignItems: 'center', gap: 1 }}>
                {type === 'Fuel' ? <LocalGasStationIcon sx={{ color: accent }} /> : <BuildIcon sx={{ color: accent }} />}
                Log {type === 'Fuel' ? 'Fuel Refill' : 'Maintenance'}
            </DialogTitle>
            <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                <Stack spacing={2} sx={{ mt: 1 }}>
                    {errorMsg && <Alert severity='error' onClose={() => setErrorMsg('')}>{errorMsg}</Alert>}

                    <ToggleButtonGroup
                        value={type}
                        exclusive
                        fullWidth
                        onChange={(_, v: EntryType | null) => { if (v) { setType(v); setErrorMsg(''); } }}
                        size='small'
                    >
                        <ToggleButton value='Fuel' sx={{ textTransform: 'none', fontWeight: 700, gap: 0.75, '&.Mui-selected': { bgcolor: `${FUEL}22`, color: FUEL, '&:hover': { bgcolor: `${FUEL}33` } } }}>
                            <LocalGasStationIcon fontSize='small' /> Fuel
                        </ToggleButton>
                        <ToggleButton value='Maintenance' sx={{ textTransform: 'none', fontWeight: 700, gap: 0.75, '&.Mui-selected': { bgcolor: `${MAINT}22`, color: MAINT, '&:hover': { bgcolor: `${MAINT}33` } } }}>
                            <BuildIcon fontSize='small' /> Maintenance
                        </ToggleButton>
                    </ToggleButtonGroup>

                    <FormControl fullWidth size='small' required>
                        <InputLabel id='log-vehicle-label'>Vehicle</InputLabel>
                        <Select
                            labelId='log-vehicle-label'
                            label='Vehicle'
                            value={vehicleId === '' ? '' : String(vehicleId)}
                            onChange={(e) => { setVehicleId(e.target.value === '' ? '' : Number(e.target.value)); setErrorMsg(''); }}
                        >
                            {vehicles.map((v) => (
                                <MenuItem key={v.id} value={String(v.id)}>{v.registrationNumber}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <AppDateTimePicker
                        fullWidth
                        size='small'
                        label='Date & Time'
                        value={date}
                        onChange={(v) => { setDate(v); setErrorMsg(''); }}
                        required
                    />

                    <TextField
                        fullWidth
                        size='small'
                        type='number'
                        label={type === 'Fuel' ? 'Total Amount Paid' : 'Amount Spent'}
                        value={amount}
                        onChange={(e) => { setAmount(e.target.value); setErrorMsg(''); }}
                        inputProps={{ step: '0.01', min: '0' }}
                        InputProps={{ startAdornment: <InputAdornment position='start'>₹</InputAdornment> }}
                        required
                    />

                    {type === 'Fuel' ? (
                        <>
                            <TextField
                                fullWidth
                                size='small'
                                type='number'
                                label='Price per Liter'
                                placeholder='Optional — enables mileage'
                                value={perLiter}
                                onChange={(e) => setPerLiter(e.target.value)}
                                inputProps={{ step: '0.5', min: '0' }}
                                InputProps={{ startAdornment: <InputAdornment position='start'>₹</InputAdornment> }}
                            />
                            <TextField
                                fullWidth
                                size='small'
                                type='number'
                                label='Odometer (Vehicle KM)'
                                placeholder='Optional — enables mileage'
                                value={vehicleKM}
                                onChange={(e) => setVehicleKM(e.target.value)}
                                inputProps={{ step: '1', min: '0' }}
                            />
                            {liters > 0 && (
                                <Box sx={{ px: 1.5, py: 1, borderRadius: '10px', bgcolor: `${FUEL}14`, border: `1px solid ${FUEL}40` }}>
                                    <Typography variant='caption' sx={{ color: FUEL, fontWeight: 700 }}>
                                        ≈ {liters.toFixed(1)} L at this price
                                    </Typography>
                                </Box>
                            )}
                        </>
                    ) : (
                        <TextField
                            fullWidth
                            size='small'
                            multiline
                            rows={3}
                            label='Work Done'
                            placeholder='e.g. Oil change + air filter replacement'
                            value={details}
                            onChange={(e) => { setDetails(e.target.value); setErrorMsg(''); }}
                            required
                        />
                    )}
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
                <Button onClick={onClose} sx={{ width: { xs: '100%', sm: 'auto' } }}>Cancel</Button>
                <Button
                    onClick={handleSubmit}
                    variant='contained'
                    disabled={isSaving}
                    sx={{ width: { xs: '100%', sm: 'auto' }, fontWeight: 700, bgcolor: accent, '&:hover': { bgcolor: accent, filter: 'brightness(1.1)' } }}
                >
                    {isSaving ? 'Saving…' : 'Log Entry'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default LogEntryDialog;

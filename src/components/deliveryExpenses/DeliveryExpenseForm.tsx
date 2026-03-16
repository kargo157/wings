import { useEffect, useState } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    InputAdornment,
    MenuItem,
    TextField,
    Typography,
    useTheme,
    useMediaQuery,
} from '@mui/material';
import RouteIcon from '@mui/icons-material/Route';

interface Props {
    open: boolean;
    expense: any | null;
    poultryOrders: any[];
    isSubmitting: boolean;
    initialDate?: string;
    onClose: () => void;
    onSubmit: (data: any) => void;
}

const defaultForm = {
    poultryOrderId: '',
    expenseDate: new Date().toISOString().split('T')[0],
    tiffin: '',
    lunch: '',
    dinner: '',
    tea: '',
    fine: '',
    extraCharges: '',
    startKm: '',
    endKm: '',
    notes: '',
};

export default function DeliveryExpenseForm({ open, expense, poultryOrders, isSubmitting, initialDate, onClose, onSubmit }: Props) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [form, setForm] = useState(defaultForm);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const isEditing = Boolean(expense?.id);

    useEffect(() => {
        if (expense) {
            setForm({
                poultryOrderId: String(expense.poultryOrderId || ''),
                expenseDate: expense.expenseDate || new Date().toISOString().split('T')[0],
                tiffin: expense.tiffin ?? '',
                lunch: expense.lunch ?? '',
                dinner: expense.dinner ?? '',
                tea: expense.tea ?? '',
                fine: expense.fine ?? '',
                extraCharges: expense.extraCharges ?? '',
                startKm: expense.startKm ?? '',
                endKm: expense.endKm ?? '',
                notes: expense.notes || '',
            });
        } else {
            setForm({
                ...defaultForm,
                poultryOrderId: poultryOrders.length === 1 ? String(poultryOrders[0].id) : '',
                expenseDate: initialDate || new Date().toISOString().split('T')[0],
            });
        }
        setErrors({});
    }, [expense, open, poultryOrders]);

    const kmDifference = (() => {
        const s = parseFloat(form.startKm);
        const e = parseFloat(form.endKm);
        if (!isNaN(s) && !isNaN(e) && e >= s) {return (e - s).toFixed(2);}
        return null;
    })();

    const validate = (): boolean => {
        const errs: Record<string, string> = {};
        if (!isEditing && !form.poultryOrderId) {errs.poultryOrderId = 'Please select a poultry order';}
        if (form.startKm === '') {errs.startKm = 'Start KM is required';}
        if (form.endKm === '') {errs.endKm = 'End KM is required';}
        if (parseFloat(form.endKm) < parseFloat(form.startKm)) {errs.endKm = 'End KM must be ≥ Start KM';}

        const numericFields = ['tiffin', 'lunch', 'dinner', 'tea', 'fine', 'extraCharges', 'startKm', 'endKm'] as const;
        numericFields.forEach(f => {
            if (form[f] !== '' && parseFloat(form[f]) < 0) {errs[f] = 'Cannot be negative';}
        });

        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleChange = (field: string, value: string) => {
        setForm(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {setErrors(prev => { const e = { ...prev }; delete e[field]; return e; });}
    };

    const handleSubmit = () => {
        if (!validate()) {return;}
        const payload: any = {
            expenseDate: form.expenseDate,
            tiffin: parseFloat(form.tiffin) || 0,
            lunch: parseFloat(form.lunch) || 0,
            dinner: parseFloat(form.dinner) || 0,
            tea: parseFloat(form.tea) || 0,
            fine: parseFloat(form.fine) || 0,
            extraCharges: parseFloat(form.extraCharges) || 0,
            startKm: parseFloat(form.startKm),
            endKm: parseFloat(form.endKm),
            notes: form.notes || null,
        };
        if (!isEditing) {payload.poultryOrderId = parseInt(form.poultryOrderId);}
        onSubmit(payload);
    };

    const numField = (label: string, field: string, icon?: string) => (
        <TextField
            label={label}
            size='small'
            fullWidth
            type='number'
            value={form[field as keyof typeof form]}
            onChange={(e) => handleChange(field, e.target.value)}
            error={Boolean(errors[field])}
            helperText={errors[field]}
            inputProps={{ min: 0, step: '0.01' }}
            InputProps={icon ? { startAdornment: <InputAdornment position='start'>{icon}</InputAdornment> } : undefined}
        />
    );

    return (
        <Dialog open={open} onClose={onClose} maxWidth={isMobile ? 'xs' : 'sm'} fullWidth >
            <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600, px: { xs: 2, sm: 3 }, pb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <RouteIcon sx={{ color: '#818cf8' }} />
                    <Typography variant='h6' fontWeight={700}>
                        {isEditing ? 'Edit Delivery Expense' : 'Add Delivery Expense'}
                    </Typography>
                </Box>
            </DialogTitle>
            <Divider sx={{ borderColor: 'divider' }} />

            <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                {/* Poultry Order Selection */}
                {!isEditing && (
                    <TextField
                        select
                        label='Poultry Order (Delivered)'
                        size='small'
                        fullWidth
                        value={form.poultryOrderId}
                        onChange={(e) => handleChange('poultryOrderId', e.target.value)}
                        error={Boolean(errors.poultryOrderId)}
                        disabled={poultryOrders.length === 1}
                        helperText={errors.poultryOrderId || (poultryOrders.length === 1 ? 'Fixed based on selected delivery route' : 'Only completed/delivered orders are shown')}
                    >
                        {poultryOrders.length === 0 ? (
                            <MenuItem disabled>No completed orders available</MenuItem>
                        ) : (
                            poultryOrders.map((o: any) => (
                                <MenuItem key={o.id} value={o.id}>
                                    {o.poultryOrderCode} — {o.poultryFarmName} ({o.driverName || 'No driver'})
                                </MenuItem>
                            ))
                        )}
                    </TextField>
                )}

                {isEditing && (
                    <Box sx={{ bgcolor: 'action.hover', borderRadius: 1.5, p: 1.5, border: '1px solid', borderColor: 'divider' }}>
                        <Typography variant='caption' sx={{ color: 'text.secondary' }}>Poultry Order</Typography>
                        <Typography variant='body1' fontWeight={700}>{expense.poultryOrderCode}</Typography>
                    </Box>
                )}

                <TextField
                    label='Expense Date'
                    type='date'
                    size='small'
                    fullWidth
                    value={form.expenseDate}
                    onChange={(e) => handleChange('expenseDate', e.target.value)}
                    InputLabelProps={{ shrink: true }}
                />

                {/* KM Section */}
                <Box>
                    <Typography variant='caption' sx={{ color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: 0.5, mb: 1, display: 'block' }}>
                        Kilometer Tracking
                    </Typography>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1.5 }}>
                        {numField('Start KM', 'startKm', '🛣️')}
                        {numField('End KM', 'endKm', '🏁')}
                        <TextField
                            label='KM Difference'
                            size='small'
                            fullWidth
                            value={kmDifference !== null ? `${kmDifference} km` : '—'}
                            disabled
                            InputProps={{ readOnly: true }}
                            sx={{ '& .MuiInputBase-input.Mui-disabled': { color: '#a5d6a7', WebkitTextFillColor: '#a5d6a7', fontWeight: 700 } }}
                        />
                    </Box>
                </Box>

                {/* Expense Fields */}
                <Box>
                    <Typography variant='caption' sx={{ color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: 0.5, mb: 1, display: 'block' }}>
                        Expenses (₹)
                    </Typography>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1.5 }}>
                        {numField('Tiffin', 'tiffin', '☕')}
                        {numField('Lunch', 'lunch', '🍱')}
                        {numField('Dinner', 'dinner', '🍽️')}
                        {numField('Tea', 'tea', '🫖')}
                        {numField('Fine', 'fine', '⚠️')}
                        {numField('Extra Charges', 'extraCharges', '➕')}
                    </Box>
                </Box>

                {/* Total Preview */}
                {(() => {
                    const t = ['tiffin', 'lunch', 'dinner', 'tea', 'fine', 'extraCharges']
                        .reduce((s, f) => s + (parseFloat(form[f as keyof typeof form] as string) || 0), 0);
                    return t > 0 ? (
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1.5, p: 1.5, bgcolor: 'rgba(244,143,177,0.07)', borderRadius: 1.5, border: '1px solid rgba(244,143,177,0.15)' }}>
                            <Typography variant='body2' sx={{ color: 'text.secondary' }}>Total Expense</Typography>
                            <Typography variant='h6' fontWeight={800} sx={{ color: '#f48fb1' }}>
                                ₹{t.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </Typography>
                        </Box>
                    ) : null;
                })()}

                <TextField
                    label='Notes (optional)'
                    size='small'
                    fullWidth
                    multiline
                    rows={2}
                    value={form.notes}
                    onChange={(e) => handleChange('notes', e.target.value)}
                    placeholder='Any additional remarks...'
                />
            </DialogContent>

            <Divider sx={{ borderColor: 'divider' }} />
            <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
                <Button onClick={onClose} variant='outlined' size='small' sx={{ borderRadius: 2, textTransform: 'none', width: { xs: '100%', sm: 'auto' } }}>
                    Cancel
                </Button>
                <Button onClick={handleSubmit} variant='contained' size='small' disabled={isSubmitting} sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700, width: { xs: '100%', sm: 'auto' } }}>
                    {isSubmitting ? 'Saving...' : isEditing ? 'Update Expense' : 'Save Expense'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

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
    Typography,
    Divider,
    Chip,
    InputAdornment,
    ToggleButtonGroup,
    ToggleButton,
} from '@mui/material';
import StoreIcon from '@mui/icons-material/Store';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import type { CollectionInput, CollectionOrderView, CollectionRecord } from '../../api/generated/models';
import { useGetApiUsers } from '../../api/generated/users/users';
import { useGetApiVehicles } from '../../api/generated/vehicles/vehicles';

interface CollectionFormProps {
    open: boolean;
    shop: CollectionOrderView | null;
    record?: CollectionRecord | null;
    onClose: () => void;
    onSubmit: (data: CollectionInput) => void;
    isSubmitting?: boolean;
}

const PAYMENT_MODES = ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'NEFT', 'RTGS', 'Other'] as const;

const collectionStatusColor = (status: string) => {
    switch (status) {
        case 'Paid': return 'success';
        case 'Partial': return 'warning';
        case 'Unpaid': return 'error';
        default: return 'default';
    }
};

/** Format a Date to the value needed by <input type="datetime-local"> */
const toDatetimeLocal = (d: Date) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const CollectionForm: FC<CollectionFormProps> = ({
    open,
    shop,
    record,
    onClose,
    onSubmit,
    isSubmitting = false,
}) => {
    const [amountCollected, setAmountCollected] = useState('');
    const [paymentMode, setPaymentMode] = useState<CollectionInput['paymentMode']>('Cash');
    const [source, setSource] = useState<CollectionInput['source']>('Shop');
    const [collectedById, setCollectedById] = useState<string>('');
    const [vehicleId, setVehicleId] = useState<string>('');
    const [referenceNumber, setReferenceNumber] = useState('');
    const [notes, setNotes] = useState('');
    const [collectedAt, setCollectedAt] = useState<string>(toDatetimeLocal(new Date()));

    const { data: usersData } = useGetApiUsers();
    const { data: vehiclesData } = useGetApiVehicles();

    const users = (usersData as any)?.data || [];
    const vehicles = (vehiclesData as any)?.data || [];

    // Populate form when editing an existing record, or reset for a new one
    useEffect(() => {
        if (record) {
            setAmountCollected(record.amountCollected != null ? String(record.amountCollected) : '');
            setPaymentMode(record.paymentMode as CollectionInput['paymentMode'] || 'Cash');
            setSource(record.source as CollectionInput['source'] || 'Shop');
            setCollectedById(record.collectedBy?.id ? String(record.collectedBy.id) : '');
            setVehicleId(record.vehicle?.id ? String(record.vehicle.id) : '');
            setReferenceNumber(record.referenceNumber || '');
            setNotes(record.notes || '');
            setCollectedAt(record.collectedAt ? toDatetimeLocal(new Date(record.collectedAt)) : toDatetimeLocal(new Date()));
        } else {
            setAmountCollected(
                shop?.pendingAmount != null && shop.pendingAmount > 0
                    ? String(shop.pendingAmount)
                    : '',
            );
            setPaymentMode('Cash');
            setSource('Shop');
            setCollectedById('');
            setVehicleId('');
            setReferenceNumber('');
            setNotes('');
            setCollectedAt(toDatetimeLocal(new Date()));
        }
    }, [shop, record, open]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!shop?.shopId) return;

        const payload: CollectionInput = {
            shopId: shop.shopId,
            amountCollected: parseFloat(amountCollected) || 0,
            paymentMode,
            source,
            collectedById: collectedById ? parseInt(collectedById) : undefined,
            vehicleId: source === 'Vehicle' && vehicleId ? parseInt(vehicleId) : undefined,
            referenceNumber: referenceNumber || undefined,
            notes: notes || undefined,
            collectedAt: collectedAt ? new Date(collectedAt).toISOString() : undefined,
        };
        onSubmit(payload);
    };

    const isEditMode = Boolean(record);
    const totalAmount = shop?.totalAmount ?? 0;
    const totalCollected = shop?.totalCollected ?? 0;
    const pendingAmount = shop?.pendingAmount ?? 0;

    // For validation and remaining math, "Amount Collected" must exclude the record being edited.
    const originalRecordAmount = isEditMode ? (record?.amountCollected || 0) : 0;
    const effectivePendingAmount = Math.max(0, pendingAmount + originalRecordAmount);

    const remainingAfterThis = Math.max(0, effectivePendingAmount - (parseFloat(amountCollected) || 0));
    const needsReference = ['UPI', 'Bank Transfer', 'Cheque', 'NEFT', 'RTGS'].includes(paymentMode || '');

    return (
        <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth PaperProps={{ sx: { bgcolor: '#1a1d22' } }}>
            <form onSubmit={handleSubmit}>
                <DialogTitle sx={{ pb: 1, fontWeight: 700 }}>
                    {isEditMode ? '✏️ Edit Collection Payment' : '💰 Record Collection'}
                    {shop?.collectionStatus && !isEditMode && (
                        <Chip
                            label={shop.collectionStatus}
                            color={collectionStatusColor(shop.collectionStatus) as any}
                            size='small'
                            sx={{ ml: 1.5, verticalAlign: 'middle' }}
                        />
                    )}
                </DialogTitle>

                <DialogContent>
                    <Box sx={{ display: 'grid', gap: 2, pt: 1 }}>

                        {/* ── Order Summary Banner ── */}
                        <Box
                            sx={{
                                p: 2, borderRadius: 2,
                                bgcolor: 'rgba(255,255,255,0.04)',
                                border: '1px solid rgba(255,255,255,0.08)',
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr 1fr',
                                gap: 1.5,
                            }}
                        >
                            <Box>
                                <Typography variant='caption' color='text.secondary'>Shop</Typography>
                                <Typography variant='body2' fontWeight={600}>{shop?.shopName}</Typography>
                            </Box>
                            <Box>
                                <Typography variant='caption' color='text.secondary'>Code</Typography>
                                <Typography variant='body2'>{shop?.shopCode || '—'}</Typography>
                            </Box>
                            <Box>
                                <Typography variant='caption' color='text.secondary'>Total Bill</Typography>
                                <Typography variant='body1' fontWeight={700} color='primary.main'>
                                    ₹{Number(totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </Typography>
                            </Box>
                            <Box>
                                <Typography variant='caption' color='text.secondary'>Already Collected</Typography>
                                <Typography variant='body2' color='success.main' fontWeight={600}>
                                    ₹{Number(totalCollected).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </Typography>
                            </Box>
                            <Box>
                                <Typography variant='caption' color='text.secondary'>Pending</Typography>
                                <Typography variant='body2' color='error.main' fontWeight={600}>
                                    ₹{Number(pendingAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </Typography>
                            </Box>
                        </Box>

                        <Divider sx={{ borderColor: 'rgba(255,255,255,0.07)' }} />

                        {/* ── Source Toggle ── */}
                        <Box>
                            <Typography variant='caption' color='text.secondary' sx={{ mb: 0.75, display: 'block', fontWeight: 600 }}>
                                Collecting From
                            </Typography>
                            <ToggleButtonGroup
                                exclusive
                                value={source}
                                onChange={(_, val) => val && setSource(val)}
                                size='small'
                                color='primary'
                                fullWidth
                            >
                                <ToggleButton value='Shop'>
                                    <StoreIcon fontSize='small' sx={{ mr: 0.75 }} /> Shop Directly
                                </ToggleButton>
                                <ToggleButton value='Vehicle'>
                                    <LocalShippingIcon fontSize='small' sx={{ mr: 0.75 }} /> Vehicle Driver
                                </ToggleButton>
                            </ToggleButtonGroup>
                        </Box>

                        {/* ── Vehicle Selector (only when source = Vehicle) ── */}
                        {source === 'Vehicle' && (
                            <FormControl fullWidth required>
                                <InputLabel>Vehicle</InputLabel>
                                <Select value={vehicleId} label='Vehicle' onChange={e => setVehicleId(e.target.value)}>
                                    {vehicles.map((v: any) => (
                                        <MenuItem key={v.id} value={String(v.id)}>
                                            {v.registrationNumber} ({v.vehicleType})
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}

                        {/* ── Collection Agent ── */}
                        <FormControl fullWidth>
                            <InputLabel>Collection Agent</InputLabel>
                            <Select value={collectedById} label='Collection Agent' onChange={e => setCollectedById(e.target.value)}>
                                <MenuItem value=''>— None —</MenuItem>
                                {users.map((u: any) => (
                                    <MenuItem key={u.id} value={String(u.id)}>
                                        {u.firstName} {u.lastName} ({u.username})
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* ── Amount ── */}
                        <TextField
                            required
                            label='Amount Collected (₹)'
                            type='number'
                            fullWidth
                            value={amountCollected}
                            onChange={e => setAmountCollected(e.target.value)}
                            inputProps={{ min: 0.01, step: 0.01 }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position='start'>
                                        <CurrencyRupeeIcon fontSize='small' />
                                    </InputAdornment>
                                ),
                            }}
                        />

                        {/* ── Payment Mode ── */}
                        <FormControl fullWidth required>
                            <InputLabel>Payment Mode</InputLabel>
                            <Select
                                value={paymentMode}
                                label='Payment Mode'
                                onChange={e => setPaymentMode(e.target.value as CollectionInput['paymentMode'])}
                            >
                                {PAYMENT_MODES.map(m => (
                                    <MenuItem key={m} value={m}>{m}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* ── Reference Number (non-cash) ── */}
                        {needsReference && (
                            <TextField
                                label={
                                    paymentMode === 'Cheque' ? 'Cheque Number'
                                        : paymentMode === 'UPI' ? 'UPI Transaction ID'
                                            : 'Reference / Transaction ID'
                                }
                                fullWidth
                                value={referenceNumber}
                                onChange={e => setReferenceNumber(e.target.value)}
                            />
                        )}

                        {/* ── Collected At (datetime picker) ── */}
                        <TextField
                            label='Collection Date & Time'
                            type='datetime-local'
                            fullWidth
                            value={collectedAt}
                            onChange={e => setCollectedAt(e.target.value)}
                            InputLabelProps={{ shrink: true }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position='start'>
                                        <CalendarTodayIcon fontSize='small' />
                                    </InputAdornment>
                                ),
                            }}
                        />

                        {/* ── Notes ── */}
                        <TextField
                            label='Notes (optional)'
                            fullWidth
                            multiline
                            rows={2}
                            value={notes}
                            onChange={e => setNotes(e.target.value)}
                        />

                        {/* ── Remaining Balance Preview ── */}
                        <Box
                            sx={{
                                p: 1.5, borderRadius: 1.5,
                                bgcolor: remainingAfterThis <= 0 ? 'rgba(76,175,80,0.12)' : 'rgba(255,152,0,0.1)',
                                border: '1px solid',
                                borderColor: remainingAfterThis <= 0 ? 'rgba(76,175,80,0.3)' : 'rgba(255,152,0,0.3)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                            }}
                        >
                            <Typography variant='body2' color={remainingAfterThis <= 0 ? 'success.main' : 'warning.main'} fontWeight={600}>
                                {remainingAfterThis <= 0 ? '✓ Fully settled after this payment' : 'Remaining after this payment:'}
                            </Typography>
                            {remainingAfterThis > 0 && (
                                <Typography variant='body1' fontWeight={800} color='warning.main'>
                                    ₹{remainingAfterThis.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </Typography>
                            )}
                        </Box>
                    </Box>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={onClose} disabled={isSubmitting} sx={{ textTransform: 'none' }}>
                        Cancel
                    </Button>
                    <Button
                        type='submit'
                        variant='contained'
                        color='success'
                        disabled={isSubmitting || !amountCollected || parseFloat(amountCollected) <= 0}
                        sx={{ textTransform: 'none', fontWeight: 700 }}
                    >
                        {isSubmitting ? 'Saving…' : isEditMode ? 'Save Changes' : 'Record Payment'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default CollectionForm;

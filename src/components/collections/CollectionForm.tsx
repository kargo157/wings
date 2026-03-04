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
import StoreIcon from '@mui/icons-material/Storefront';
import PersonIcon from '@mui/icons-material/Person';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import type { CollectionInput, CollectionOrderView, CollectionRecord, ShopOrder } from '../../api/generated/models';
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
    const [driverId, setDriverId] = useState<string>('');
    const [referenceNumber, setReferenceNumber] = useState('');
    const [notes, setNotes] = useState('');
    const [collectedAt, setCollectedAt] = useState<string>(toDatetimeLocal(new Date()));

    const { data: usersData } = useGetApiUsers();
    const { data: vehiclesData } = useGetApiVehicles();

    const users = (usersData as any)?.data || [];
    const drivers = users.filter((u: any) => u.role?.toLowerCase() === 'driver');
    const vehicles = (vehiclesData as any)?.data || [];

    const preAssignedDriverName = (shop?.orders?.[0] as any)?.driverName;
    const recordDriverName = (record as any)?.driver
        ? `${(record as any).driver.firstName} ${(record as any).driver.lastName}`
        : '';
    const displayedDriverName = recordDriverName || preAssignedDriverName;
    const hasDriverAssociated = Boolean(displayedDriverName);
    const isFromDeliveryPage = Boolean(preAssignedDriverName);

    // Populate form when editing an existing record, or reset for a new one
    useEffect(() => {
        if (record) {
            setAmountCollected(record.amountCollected != null ? String(record.amountCollected) : '');
            setPaymentMode(record.paymentMode as CollectionInput['paymentMode'] || 'Cash');
            setSource(record.source as CollectionInput['source'] || 'Shop');
            setCollectedById(record.collectedBy?.id ? String(record.collectedBy.id) : '');
            setVehicleId(record.vehicle?.id ? String(record.vehicle.id) : '');
            setDriverId((record as any).driver?.id ? String((record as any).driver.id) : '');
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
            setVehicleId(shop?.orders?.[0]?.assignedVehicleId ? String(shop.orders[0].assignedVehicleId) : '');
            setDriverId(shop?.orders?.[0]?.driverId ? String(shop.orders[0].driverId) : '');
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
            orderId: shop.orders?.[0]?.orderID,
            amountCollected: parseFloat(amountCollected) || 0,
            paymentMode,
            source,
            collectedById: collectedById ? parseInt(collectedById) : undefined,
            vehicleId: vehicleId ? parseInt(vehicleId) : undefined,
            driverId: driverId ? parseInt(driverId) : undefined,
            referenceNumber: referenceNumber || undefined,
            notes: notes || undefined,
            collectedAt: collectedAt ? new Date(collectedAt).toISOString() : undefined,
        };
        onSubmit(payload);
    };

    const isEditMode = Boolean(record);
    const totalAmount = Number(shop?.totalAmount ?? 0);
    const totalCollected = Number(shop?.totalCollected ?? 0);
    const pendingAmount = Number(shop?.pendingAmount ?? 0);

    // For validation and remaining math, "Amount Collected" must exclude the record being edited.
    const originalRecordAmount = isEditMode ? Number(record?.amountCollected || 0) : 0;
    const effectivePendingAmount = Math.max(0, pendingAmount + originalRecordAmount);

    const inputCollectedValue = parseFloat(amountCollected) || 0;
    const remainingAfterThis = Math.max(0, effectivePendingAmount - inputCollectedValue);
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

                        {/* ── Source Toggle (Hide if from delivery page) ── */}
                        {!isEditMode && !isFromDeliveryPage && (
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
                                        <PersonIcon fontSize='small' sx={{ mr: 0.75 }} /> Driver
                                    </ToggleButton>
                                </ToggleButtonGroup>
                            </Box>
                        )}

                        {/* ── Read-only Driver Display (if driver is associated) ── */}
                        {hasDriverAssociated && (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                        Collecting From
                                    </Typography>
                                    <Chip
                                        icon={<StoreIcon sx={{ fontSize: '14px !important' }} />}
                                        label="Shop Directly"
                                        size="small"
                                        sx={{
                                            bgcolor: 'rgba(76,175,80,0.1)',
                                            color: '#4ade80',
                                            border: '1px solid rgba(76,175,80,0.2)',
                                            fontWeight: 700,
                                            height: 24
                                        }}
                                    />
                                </Box>
                                <Box sx={{ p: 1.5, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 1.5, border: '1px solid rgba(255,255,255,0.08)' }}>
                                    <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 0.5, fontWeight: 600 }}>
                                        Handed over by Driver
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <PersonIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                                        <Typography variant='body2' fontWeight={600} color='white'>
                                            {displayedDriverName}
                                        </Typography>
                                    </Box>
                                </Box>
                            </Box>
                        )}

                        {/* ── Driver Selector (Hide if driver is already associated/read-only) ── */}
                        {source === 'Vehicle' && !hasDriverAssociated && (
                            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: '1fr 1fr' }}>
                                <FormControl fullWidth>
                                    <InputLabel>Vehicle</InputLabel>
                                    <Select value={vehicleId} label='Vehicle' onChange={e => setVehicleId(e.target.value)}>
                                        <MenuItem value="">— None —</MenuItem>
                                        {vehicles.map((v: any) => (
                                            <MenuItem key={v.id} value={String(v.id)}>
                                                {v.registrationNumber}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                                <FormControl fullWidth required>
                                    <InputLabel>Driver</InputLabel>
                                    <Select value={driverId} label='Driver' onChange={e => setDriverId(e.target.value)}>
                                        <MenuItem value="">— Select Driver —</MenuItem>
                                        {drivers.map((d: any) => (
                                            <MenuItem key={d.id} value={String(d.id)}>
                                                {d.firstName} {d.lastName} ({d.username})
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Box>
                        )}

                        {/* ── Collection Agent (Hide if driver is collecting on delivery) ── */}
                        {!isFromDeliveryPage && (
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
                        )}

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

                        {/* ── Reference Number ── */}
                        <TextField
                            label={
                                paymentMode === 'Cheque' ? 'Cheque Number'
                                    : paymentMode === 'UPI' ? 'UPI Transaction ID'
                                        : 'Reference / Receipt Number (Optional)'
                            }
                            fullWidth
                            value={referenceNumber}
                            onChange={e => setReferenceNumber(e.target.value)}
                        />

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
                                p: 2,
                                borderRadius: 2,
                                bgcolor: remainingAfterThis <= 0 ? 'rgba(76,175,80,0.08)' : 'rgba(255,152,0,0.08)',
                                border: '1px solid',
                                borderColor: remainingAfterThis <= 0 ? 'rgba(76,175,80,0.2)' : 'rgba(255,152,0,0.2)',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                mt: 1
                            }}
                        >
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                                <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase' }}>
                                    Balance Summary
                                </Typography>
                                {remainingAfterThis <= 0 && (
                                    <Chip label="Fully Settled" size="small" color="success" sx={{ height: 18, fontSize: '0.6rem', fontWeight: 800 }} />
                                )}
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                                <Typography variant='body2' sx={{ color: remainingAfterThis <= 0 ? 'success.light' : 'warning.light', fontWeight: 500 }}>
                                    {remainingAfterThis <= 0 ? 'Customer will have zero balance' : 'Remaining after this payment'}
                                </Typography>
                                <Typography variant='h6' sx={{ color: remainingAfterThis <= 0 ? 'success.main' : 'warning.main', fontWeight: 800, fontSize: '1.2rem' }}>
                                    ₹{remainingAfterThis.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </Typography>
                            </Box>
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

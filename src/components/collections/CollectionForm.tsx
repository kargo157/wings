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
import type { CollectionInput, CollectionOrderView, CollectionRecord } from '../../api/generated/models';
import { useGetApiUsers } from '../../api/generated/users/users';
import { useGetApiVehicles } from '../../api/generated/vehicles/vehicles';

interface CollectionFormProps {
    open: boolean;
    order: CollectionOrderView | null;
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

const CollectionForm: FC<CollectionFormProps> = ({
    open,
    order,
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

    const { data: usersData } = useGetApiUsers();
    const { data: vehiclesData } = useGetApiVehicles();

    const users = (usersData as any)?.data || [];
    const vehicles = (vehiclesData as any)?.data || [];

    useEffect(() => {
        if (record) {
            setAmountCollected(record.amountCollected != null ? String(record.amountCollected) : '');
            setPaymentMode(record.paymentMode as CollectionInput['paymentMode'] || 'Cash');
            setSource(record.source as CollectionInput['source'] || 'Shop');
            setCollectedById(record.collectedBy?.id ? String(record.collectedBy.id) : '');
            setVehicleId(record.vehicle?.id ? String(record.vehicle.id) : '');
            setReferenceNumber(record.referenceNumber || '');
            setNotes(record.notes || '');
        } else {
            // Pre-fill with pending amount as suggestion
            if (order) {
                setAmountCollected(order.pendingAmount != null && order.pendingAmount > 0 ? String(order.pendingAmount) : '');
            } else {
                setAmountCollected('');
            }
            setPaymentMode('Cash');
            setSource('Shop');
            setCollectedById('');
            setVehicleId('');
            setReferenceNumber('');
            setNotes('');
        }
    }, [order, record, open]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!order?.orderId) return;

        const payload: CollectionInput = {
            orderId: order.orderId,
            amountCollected: parseFloat(amountCollected) || 0,
            paymentMode,
            source,
            collectedById: collectedById ? parseInt(collectedById) : undefined,
            vehicleId: source === 'Vehicle' && vehicleId ? parseInt(vehicleId) : undefined,
            referenceNumber: referenceNumber || undefined,
            notes: notes || undefined,
        };
        onSubmit(payload);
    };

    const isEditMode = Boolean(record);
    const totalAmount = order?.totalAmount ?? 0;
    const totalCollected = order?.totalCollected ?? 0;

    // In edit mode, the pending amount shouldn't deduct the CURRENT record's amount 
    // because we are modifying THAT amount. So we treat existing record amount as part of pending.
    const originalRecordAmount = isEditMode ? (record?.amountCollected || 0) : 0;
    const effectivePendingAmount = (order?.pendingAmount ?? 0) + originalRecordAmount;

    // If we're editing, modifying 'amountCollected' shifts the effective pending amount
    const remainingAfterThis = Math.max(0, effectivePendingAmount - (parseFloat(amountCollected) || 0));
    const needsReference = ['UPI', 'Bank Transfer', 'Cheque', 'NEFT', 'RTGS'].includes(paymentMode || '');

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <form onSubmit={handleSubmit}>
                <DialogTitle sx={{ pb: 1 }}>
                    {isEditMode ? 'Edit Collection Payment' : 'Record Collection'}
                    {order?.collectionStatus && !isEditMode && (
                        <Chip
                            label={order.collectionStatus}
                            color={collectionStatusColor(order.collectionStatus) as any}
                            size="small"
                            sx={{ ml: 1.5, verticalAlign: 'middle' }}
                        />
                    )}
                </DialogTitle>

                <DialogContent>
                    <Box sx={{ display: 'grid', gap: 2, pt: 1 }}>
                        {/* Order Summary */}
                        <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'action.hover', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 1.5 }}>
                            <Box>
                                <Typography variant="caption" color="text.secondary">Order</Typography>
                                <Typography variant="body2" fontWeight={700}>{order?.orderCode}</Typography>
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary">Shop</Typography>
                                <Typography variant="body2" fontWeight={600}>{order?.shopName}</Typography>
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary">Vehicle</Typography>
                                <Typography variant="body2">{order?.vehicle?.registrationNumber || '—'}</Typography>
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary">Total Bill</Typography>
                                <Typography variant="body1" fontWeight={700} color="primary.main">
                                    ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </Typography>
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary">Already Collected</Typography>
                                <Typography variant="body2" color="success.main" fontWeight={600}>
                                    ₹{totalCollected.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </Typography>
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary">Pending</Typography>
                                <Typography variant="body2" color="error.main" fontWeight={600}>
                                    ₹{effectivePendingAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </Typography>
                            </Box>
                        </Box>

                        <Divider />

                        {/* Source toggle */}
                        <Box>
                            <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                                Collecting From
                            </Typography>
                            <ToggleButtonGroup
                                exclusive
                                value={source}
                                onChange={(_, val) => val && setSource(val)}
                                size="small"
                                color="primary"
                                fullWidth
                            >
                                <ToggleButton value="Shop">
                                    <StoreIcon fontSize="small" sx={{ mr: 1 }} /> Shop Directly
                                </ToggleButton>
                                <ToggleButton value="Vehicle">
                                    <LocalShippingIcon fontSize="small" sx={{ mr: 1 }} /> Vehicle Driver
                                </ToggleButton>
                            </ToggleButtonGroup>
                        </Box>

                        {/* Vehicle selector (only when source = Vehicle) */}
                        {source === 'Vehicle' && (
                            <FormControl fullWidth required>
                                <InputLabel>Vehicle</InputLabel>
                                <Select
                                    value={vehicleId}
                                    label="Vehicle"
                                    onChange={e => setVehicleId(e.target.value)}
                                >
                                    {vehicles.map((v: any) => (
                                        <MenuItem key={v.id} value={String(v.id)}>
                                            {v.registrationNumber} ({v.vehicleType})
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}

                        {/* Collection Agent */}
                        <FormControl fullWidth>
                            <InputLabel>Collection Agent</InputLabel>
                            <Select
                                value={collectedById}
                                label="Collection Agent"
                                onChange={e => setCollectedById(e.target.value)}
                            >
                                <MenuItem value="">— None —</MenuItem>
                                {users.map((u: any) => (
                                    <MenuItem key={u.id} value={String(u.id)}>
                                        {u.firstName} {u.lastName} ({u.username})
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* Amount */}
                        <TextField
                            required
                            label="Amount Collected (₹)"
                            type="number"
                            fullWidth
                            value={amountCollected}
                            onChange={e => setAmountCollected(e.target.value)}
                            inputProps={{ min: 0.01, step: 0.01 }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <CurrencyRupeeIcon fontSize="small" />
                                    </InputAdornment>
                                ),
                            }}
                        />

                        <FormControl fullWidth required>
                            <InputLabel>Payment Mode</InputLabel>
                            <Select
                                value={paymentMode}
                                label="Payment Mode"
                                onChange={e => setPaymentMode(e.target.value as CollectionInput['paymentMode'])}
                            >
                                {PAYMENT_MODES.map(m => (
                                    <MenuItem key={m} value={m}>{m}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* Reference number (for non-cash) */}
                        {needsReference && (
                            <TextField
                                label={paymentMode === 'Cheque' ? 'Cheque Number' : paymentMode === 'UPI' ? 'UPI Transaction ID' : 'Reference / Transaction ID'}
                                fullWidth
                                value={referenceNumber}
                                onChange={e => setReferenceNumber(e.target.value)}
                            />
                        )}

                        <TextField
                            label="Notes (optional)"
                            fullWidth
                            multiline
                            rows={2}
                            value={notes}
                            onChange={e => setNotes(e.target.value)}
                        />

                        {/* After-this-payment balance preview */}
                        <Box
                            sx={{
                                p: 1.5,
                                borderRadius: 1.5,
                                bgcolor: remainingAfterThis <= 0 ? 'success.light' : 'warning.light',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                            }}
                        >
                            <Typography variant="body2" color={remainingAfterThis <= 0 ? 'success.dark' : 'warning.dark'}>
                                {remainingAfterThis <= 0 ? '✓ Fully settled after this payment' : 'Remaining after this payment:'}
                            </Typography>
                            {remainingAfterThis > 0 && (
                                <Typography variant="body1" fontWeight={700} color="warning.dark">
                                    ₹{remainingAfterThis.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </Typography>
                            )}
                        </Box>
                    </Box>
                </DialogContent>

                <DialogActions>
                    <Button onClick={onClose} disabled={isSubmitting}>Cancel</Button>
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={isSubmitting || !amountCollected || parseFloat(amountCollected) <= 0}
                    >
                        {isSubmitting ? 'Saving…' : isEditMode ? 'Save Changes' : 'Record Payment'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default CollectionForm;

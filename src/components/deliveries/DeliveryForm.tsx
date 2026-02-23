import { useEffect, useState, useRef, type FC } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Box,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Typography,
    Paper,
    Divider,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useGetApiHenTypes } from '../../api/generated/hen-types/hen-types';
import type { Delivery, ShopOrderWithRelations, DeliveryInput, DeliveryDataHenDeliveriesItem } from '../../api/generated/models';

interface DeliveryFormProps {
    open: boolean;
    delivery: Delivery | null;
    orders: ShopOrderWithRelations[];
    onClose: () => void;
    onSubmit: (delivery: DeliveryInput) => void;
    isSubmitting?: boolean;
    preselectedOrderId?: string;
}

const makeInitialState = (orderId = ''): DeliveryInput => ({
    orderId,
    henDeliveries: [] as DeliveryDataHenDeliveriesItem[],
    amountReceived: 0,
    paymentMethod: 'cash',
    deliveryDate: new Date().toISOString(),
    status: 'Out For Delivery',
});

const DeliveryForm: FC<DeliveryFormProps> = ({
    open,
    delivery,
    orders,
    onClose,
    onSubmit,
    isSubmitting = false,
    preselectedOrderId,
}) => {
    const { data: henTypesData } = useGetApiHenTypes();
    const henTypeCodes = henTypesData?.data?.map(h => h.code || '') ?? [];
    const isEditMode = Boolean(delivery);

    const [formData, setFormData] = useState<DeliveryInput>(makeInitialState(preselectedOrderId));

    // Track which delivery ID we last initialized so we only re-initialize
    // when the delivery actually changes (not on every render).
    const lastInitRef = useRef<{ deliveryId: string | null; open: boolean }>({
        deliveryId: null,
        open: false,
    });

    useEffect(() => {
        if (!open) return; // don't reset while dialog is closed

        const currentDeliveryId = delivery?.id ?? null;
        const alreadyInit =
            lastInitRef.current.open === open &&
            lastInitRef.current.deliveryId === currentDeliveryId;

        if (alreadyInit) return;

        lastInitRef.current = { deliveryId: currentDeliveryId, open };

        if (delivery) {
            // ── Edit mode ────────────────────────────────────────────────────
            const existingDeliveries: DeliveryDataHenDeliveriesItem[] = delivery.henDeliveries ?? [];

            const mergedEntries: DeliveryDataHenDeliveriesItem[] = henTypeCodes.map(type => {
                const existing = existingDeliveries.find(d => d.henType === type);
                return existing
                    ? { ...existing, quantity: existing.quantity ?? 0, totalWeightKg: existing.totalWeightKg ?? 0 }
                    : { henType: type, quantity: 0, totalWeightKg: 0 };
            });

            // Preserve any non-standard types that came from the server
            existingDeliveries.forEach(d => {
                if (d.henType && !henTypeCodes.includes(d.henType)) {
                    mergedEntries.push({ ...d, quantity: d.quantity ?? 0, totalWeightKg: d.totalWeightKg ?? 0 });
                }
            });

            // Find the orderId from the matched order
            const matchedOrder = orders.find(o => o.delivery?.id === delivery.id);
            const resolvedOrderId = (matchedOrder as any)?.orderID ?? (matchedOrder as any)?.orderId ?? (delivery as any).orderId ?? preselectedOrderId ?? '';

            setFormData({
                orderId: resolvedOrderId,
                henDeliveries: mergedEntries,
                amountReceived: delivery.amountReceived ?? 0,
                paymentMethod: delivery.paymentMethod ?? 'cash',
                deliveryDate: delivery.deliveryDate ?? new Date().toISOString(),
                status: delivery.status ?? 'Delivered',
            });
        } else {
            // ── Create mode ──────────────────────────────────────────────────
            setFormData({
                ...makeInitialState(preselectedOrderId),
                henDeliveries: henTypeCodes.map(type => ({ henType: type, quantity: 0, totalWeightKg: 0 })),
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, delivery?.id]);

    // When hen types load in create mode, populate the grid if still empty
    useEffect(() => {
        if (!open || isEditMode || henTypeCodes.length === 0) return;
        setFormData(prev => {
            if ((prev.henDeliveries?.length ?? 0) > 0) return prev;
            return {
                ...prev,
                henDeliveries: henTypeCodes.map(type => ({ henType: type, quantity: 0, totalWeightKg: 0 })),
            };
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [henTypeCodes.length, open]);

    // ── Field helpers ────────────────────────────────────────────────────────
    const handleHenDeliveryChange = (
        index: number,
        field: keyof DeliveryDataHenDeliveriesItem,
        value: string | number,
    ) => {
        setFormData(prev => {
            const updated = [...(prev.henDeliveries ?? [])];
            updated[index] = { ...updated[index], [field]: value };
            return { ...prev, henDeliveries: updated };
        });
    };

    const handleNumberChange = (field: keyof DeliveryInput, value: string) => {
        setFormData(prev => ({ ...prev, [field]: Number(value) || 0 }));
    };

    const handleChange = (field: keyof DeliveryInput, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    // ── Submission ───────────────────────────────────────────────────────────
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.orderId && !isEditMode) {
            alert('Please select an Order');
            return;
        }

        const validDeliveries = (formData.henDeliveries ?? []).filter(d => (d.quantity ?? 0) > 0);

        if (validDeliveries.length === 0) {
            alert('Please enter a quantity for at least one hen type');
            return;
        }

        onSubmit({ ...formData, henDeliveries: validDeliveries });
    };

    // ── Build order options ──────────────────────────────────────────────────
    // In edit mode, always show the current order even if it already has a delivery
    const orderOptions: ShopOrderWithRelations[] = isEditMode
        ? orders  // the dashboard pre-filters to just this order
        : orders.filter(o => !o.delivery); // create: only orders without a delivery

    return (
        <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
            <form onSubmit={handleSubmit}>
                <DialogTitle sx={{ fontWeight: 700 }}>
                    {isEditMode ? 'Edit Delivery' : 'Record Delivery'}
                </DialogTitle>

                <DialogContent>
                    <Box sx={{ display: 'grid', gap: 2.5, pt: 1 }}>

                        {/* ── Order + Status ──────────────────────────────── */}
                        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                            <FormControl fullWidth required disabled={isEditMode || !!preselectedOrderId}>
                                <InputLabel id='order-label'>Order</InputLabel>
                                <Select
                                    labelId='order-label'
                                    value={formData.orderId}
                                    label='Order'
                                    onChange={(e) => handleChange('orderId', e.target.value)}
                                >
                                    {orderOptions.map((order) => (
                                        <MenuItem
                                            key={(order as any).orderID ?? (order as any).orderId ?? Math.random()}
                                            value={(order as any).orderID ?? (order as any).orderId ?? ''}
                                        >
                                            {order.shopName} – {order.orderCode}
                                        </MenuItem>
                                    ))}
                                    {/* Fallback when orders list is empty but we have a preselected id */}
                                    {orderOptions.length === 0 && formData.orderId && (
                                        <MenuItem value={formData.orderId}>
                                            {formData.orderId}
                                        </MenuItem>
                                    )}
                                </Select>
                            </FormControl>

                            <FormControl fullWidth required>
                                <InputLabel id='status-label'>Status</InputLabel>
                                <Select
                                    labelId='status-label'
                                    value={formData.status ?? ''}
                                    label='Status'
                                    onChange={(e) => handleChange('status', e.target.value)}
                                >
                                    <MenuItem value='Ordered'>Ordered</MenuItem>
                                    <MenuItem value='Out For Delivery'>Out For Delivery</MenuItem>
                                    <MenuItem value='Delivered'>Delivered</MenuItem>
                                    <MenuItem value='Cancelled'>Cancelled</MenuItem>
                                </Select>
                            </FormControl>
                        </Box>

                        {/* ── Hen Deliveries ──────────────────────────────── */}
                        <Divider textAlign='left'>
                            <Typography variant='caption' fontWeight={700} color='text.secondary'>
                                HEN DELIVERIES
                            </Typography>
                        </Divider>

                        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 2 }}>
                            {(formData.henDeliveries ?? []).map((entry, index) => (
                                <Paper
                                    key={entry.henType ?? index}
                                    variant='outlined'
                                    sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5, borderRadius: 2 }}
                                >
                                    <Typography variant='subtitle2' fontWeight={700} textTransform='uppercase' fontSize='0.72rem' color='text.secondary'>
                                        {entry.henType?.replace(/_/g, ' ')}
                                    </Typography>
                                    <TextField
                                        label='Quantity'
                                        type='number'
                                        size='small'
                                        value={entry.quantity ?? 0}
                                        onChange={(e) => handleHenDeliveryChange(index, 'quantity', Number(e.target.value))}
                                        inputProps={{ min: 0 }}
                                    />
                                    <TextField
                                        label='Weight (kg)'
                                        type='number'
                                        size='small'
                                        value={entry.totalWeightKg ?? 0}
                                        onChange={(e) => handleHenDeliveryChange(index, 'totalWeightKg', Number(e.target.value))}
                                        inputProps={{ min: 0, step: 0.1 }}
                                    />
                                </Paper>
                            ))}
                        </Box>

                        {/* ── Financials ──────────────────────────────────── */}
                        <Divider textAlign='left'>
                            <Typography variant='caption' fontWeight={700} color='text.secondary'>
                                FINANCIALS
                            </Typography>
                        </Divider>

                        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                            <TextField
                                required
                                label='Amount Received'
                                type='number'
                                value={formData.amountReceived}
                                onChange={(e) => handleNumberChange('amountReceived', e.target.value)}
                                inputProps={{ min: 0, step: 0.01 }}
                                InputProps={{ startAdornment: '₹' }}
                            />

                            <FormControl fullWidth required>
                                <InputLabel id='payment-method-label'>Payment Method</InputLabel>
                                <Select
                                    labelId='payment-method-label'
                                    value={formData.paymentMethod ?? 'cash'}
                                    label='Payment Method'
                                    onChange={(e) => handleChange('paymentMethod', e.target.value)}
                                >
                                    <MenuItem value='cash'>Cash</MenuItem>
                                    <MenuItem value='bank-transfer'>Bank Transfer</MenuItem>
                                    <MenuItem value='upi'>UPI</MenuItem>
                                    <MenuItem value='credit'>Credit</MenuItem>
                                </Select>
                            </FormControl>
                        </Box>

                        {/* ── Delivery Date ───────────────────────────────── */}
                        <DatePicker
                            label='Delivery Date'
                            value={formData.deliveryDate ? new Date(formData.deliveryDate) : new Date()}
                            onChange={(date) =>
                                handleChange('deliveryDate', date?.toISOString() ?? new Date().toISOString())
                            }
                            slotProps={{
                                textField: { fullWidth: true, required: true },
                            }}
                        />
                    </Box>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={onClose} disabled={isSubmitting} color='inherit'>
                        Cancel
                    </Button>
                    <Button
                        type='submit'
                        variant='contained'
                        color='primary'
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Saving…' : isEditMode ? 'Save Changes' : 'Record Delivery'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default DeliveryForm;

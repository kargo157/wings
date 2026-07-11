import { useEffect, useState, useMemo, type FC } from 'react';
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
    useTheme,
    useMediaQuery,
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
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const { data: henTypesData } = useGetApiHenTypes();
    const henTypeCodes = useMemo(() =>
        henTypesData?.data?.map(h => h.code || '') ?? [],
        [henTypesData?.data],
    );
    const isEditMode = Boolean(delivery);

    const [formData, setFormData] = useState<DeliveryInput>(makeInitialState(preselectedOrderId));

    // Hen types actually ordered on a given shop order — the delivery grid is scoped
    // to these instead of the full hen type catalog
    const henTypesForOrder = (orderId: string): string[] => {
        const order = orders.find(o => ((o as any).orderID ?? (o as any).orderId) === orderId);
        const ordered = ((order as any)?.orderDetails ?? [])
            .map((d: { henType?: string }) => d.henType)
            .filter(Boolean) as string[];
        return ordered.length > 0 ? Array.from(new Set(ordered)) : henTypeCodes;
    };

    useEffect(() => {
        if (!open) {return;}

        if (delivery) {
            // ── Edit mode ────────────────────────────────────────────────────
            const existingDeliveries: DeliveryDataHenDeliveriesItem[] = delivery.henDeliveries ?? [];

            // Find the orderId from the matched order or props
            const matchedOrder = orders.find(o => o.delivery?.id === delivery.id);
            const resolvedOrderId = (matchedOrder as any)?.orderID ?? (matchedOrder as any)?.orderId ?? (delivery as any).orderId ?? preselectedOrderId ?? '';

            const scopedTypes = henTypesForOrder(resolvedOrderId);
            const mergedEntries: DeliveryDataHenDeliveriesItem[] = scopedTypes.map(type => {
                const existing = existingDeliveries.find(d => d.henType === type);
                return existing
                    ? { ...existing, quantity: existing.quantity ?? 0, totalWeightKg: existing.totalWeightKg ?? 0 }
                    : { henType: type, quantity: 0, totalWeightKg: 0 };
            });

            // Preserve any non-standard types that came from the server
            existingDeliveries.forEach(d => {
                if (d.henType && !scopedTypes.includes(d.henType)) {
                    mergedEntries.push({ ...d, quantity: d.quantity ?? 0, totalWeightKg: d.totalWeightKg ?? 0 });
                }
            });

            setFormData({
                orderId: resolvedOrderId,
                henDeliveries: mergedEntries,
                deliveryDate: delivery.deliveryDate ?? new Date().toISOString(),
                status: delivery.status ?? 'Delivered',
            });
        } else {
            // ── Create mode ──────────────────────────────────────────────────
            setFormData({
                ...makeInitialState(preselectedOrderId),
                henDeliveries: henTypesForOrder(preselectedOrderId ?? '').map(type => ({ henType: type, quantity: 0, totalWeightKg: 0 })),
            });
        }
    }, [open, delivery, preselectedOrderId, henTypeCodes]);

    // When hen types load in create mode, populate the grid if still empty
    useEffect(() => {
        if (!open || isEditMode || henTypeCodes.length === 0) {return;}
        setFormData(prev => {
            if ((prev.henDeliveries?.length ?? 0) > 0) {return prev;}
            return {
                ...prev,
                henDeliveries: henTypesForOrder(prev.orderId ?? '').map(type => ({ henType: type, quantity: 0, totalWeightKg: 0 })),
            };
        });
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

    const handleChange = (field: keyof DeliveryInput, value: string) => {
        setFormData(prev => {
            if (field === 'orderId' && !isEditMode) {
                // Re-scope the hen delivery grid to the newly selected order
                return {
                    ...prev,
                    orderId: value,
                    henDeliveries: henTypesForOrder(value).map(type => ({ henType: type, quantity: 0, totalWeightKg: 0 })),
                };
            }
            return { ...prev, [field]: value };
        });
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
        <Dialog open={open} onClose={onClose} maxWidth={isMobile ? 'xs' : 'md'} fullWidth>
            <form onSubmit={handleSubmit}>
                <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600, px: { xs: 2, sm: 3 } }}>
                    {isEditMode ? 'Edit Delivery' : 'Record Delivery'}
                </DialogTitle>

                <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                    <Box sx={{ display: 'grid', gap: 2.5, pt: 1 }}>

                        {/* ── Order + Status ──────────────────────────────── */}
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                            <FormControl fullWidth required disabled={isEditMode || !!preselectedOrderId}>
                                <InputLabel id='order-label'>Order</InputLabel>
                                <Select
                                    labelId='order-label'
                                    value={formData.orderId}
                                    label='Order'
                                    onChange={(e) => handleChange('orderId', e.target.value)}
                                    size='small'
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
                                    size='small'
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

                <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
                    <Button onClick={onClose} disabled={isSubmitting} color='inherit' sx={{ width: { xs: '100%', sm: 'auto' } }}>
                        Cancel
                    </Button>
                    <Button
                        type='submit'
                        variant='contained'
                        color='primary'
                        disabled={isSubmitting}
                        sx={{ width: { xs: '100%', sm: 'auto' } }}
                    >
                        {isSubmitting ? 'Saving…' : isEditMode ? 'Save Changes' : 'Record Delivery'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default DeliveryForm;

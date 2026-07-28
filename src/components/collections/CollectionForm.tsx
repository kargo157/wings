import { useEffect, useState, type FC } from 'react';
import { alpha } from '@mui/material/styles';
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
    useTheme,
    useMediaQuery,
} from '@mui/material';
import StoreIcon from '@mui/icons-material/Storefront';
import PersonIcon from '@mui/icons-material/Person';
import LockIcon from '@mui/icons-material/Lock';
import { AppDateTimePicker } from '../common/AppDatePickers';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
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
    /** When true (Delivery route): no source toggle, always Driver, driver auto-populated read-only.
     *  When false/undefined (Collections page): show Shop Directly + Driver toggle tabs. */
    fromDelivery?: boolean;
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
    fromDelivery = false,
}) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [amountCollected, setAmountCollected] = useState('');
    const [paymentMode, setPaymentMode] = useState<CollectionInput['paymentMode']>('Cash');
    const [source, setSource] = useState<'Shop' | 'Vehicle'>('Shop');
    const [collectedById, setCollectedById] = useState<string>('');
    const [vehicleId, setVehicleId] = useState<string>('');
    const [billNumber, setBillNumber] = useState('');
    const [notes, setNotes] = useState('');
    const [collectedAt, setCollectedAt] = useState<string>(toDatetimeLocal(new Date()));
    const [collectedByError, setCollectedByError] = useState<string>('');

    const { data: usersData } = useGetApiUsers();
    const { data: vehiclesData } = useGetApiVehicles();

    const users = (usersData as any)?.data || [];
    const vehicles = (vehiclesData as any)?.data || [];

    // Driver and vehicle always come from the ORDER
    const firstOrder = shop?.orders?.[0] as any;
    const orderDriverId = String(
        firstOrder?.driverId || firstOrder?.driverID || firstOrder?.driver?.id || '',
    );
    const orderVehicleId = String(
        firstOrder?.vehicleId || firstOrder?.vehicleID ||
        firstOrder?.assignedVehicleId || firstOrder?.vehicle?.id || '',
    );

    // Resolve driver from users list
    const resolvedDriver = orderDriverId
        ? users.find((u: any) => String(u.id) === orderDriverId)
        : null;
    const driverDisplayName = resolvedDriver
        ? `${resolvedDriver.firstName} ${resolvedDriver.lastName}`.trim()
        : (firstOrder?.driverName ||
            (firstOrder?.driver
                ? `${firstOrder?.driver?.firstName || ''} ${firstOrder?.driver?.lastName || ''}`.trim()
                : ''));

    // Resolve vehicle reg number
    const resolvedVehicle = orderVehicleId
        ? vehicles.find((v: any) => String(v.id) === orderVehicleId)
        : null;
    const vehicleRegNo = resolvedVehicle?.registrationNumber
        || firstOrder?.vehicle?.registrationNumber
        || '';

    // Populate form on open
    useEffect(() => {
        if (record) {
            setAmountCollected(record.amountCollected !== null && record.amountCollected !== undefined ? String(record.amountCollected) : '');
            setPaymentMode(record.paymentMode as CollectionInput['paymentMode'] || 'Cash');
            setBillNumber(record.billNumber || '');
            setNotes(record.notes || '');
            setCollectedAt(record.collectedAt ? toDatetimeLocal(new Date(record.collectedAt)) : toDatetimeLocal(new Date()));
            // Restore source from existing record (only for Collections page)
            if (!fromDelivery) {
                setSource((record.source as 'Shop' | 'Vehicle') || 'Shop');
                setVehicleId(String((record as any).vehicleId || orderVehicleId || ''));
                setCollectedById(String(record.collectedById || orderDriverId || ''));
            }
        } else {
            setAmountCollected('');
            setPaymentMode('Cash');
            setBillNumber('');
            setNotes('');
            setCollectedAt(toDatetimeLocal(new Date()));
            if (!fromDelivery) {
                setSource('Shop');
                setVehicleId('');
                setCollectedById('');
            }
        }

        // Delivery context: driver collected from the shop; source is 'Vehicle'
        // (office will later collect from the vehicle driver, not directly from the shop)
        if (fromDelivery) {
            setSource('Vehicle');
            setCollectedById(orderDriverId);
            setVehicleId(orderVehicleId);
        }
    }, [shop, record, open, orderDriverId, orderVehicleId, fromDelivery]);

    // When source tab changes in Collections page, reset vehicleId/collectedById to order defaults
    const handleSourceChange = (_: React.MouseEvent, newSource: 'Shop' | 'Vehicle' | null) => {
        if (!newSource) { return; }
        setSource(newSource);
        setCollectedByError(''); // Clear error when switching tabs
        if (newSource === 'Vehicle') {
            setVehicleId(orderVehicleId);
            setCollectedById(orderDriverId);
        } else {
            setVehicleId('');
            setCollectedById('');
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!shop?.shopId) { return; }

        // Validate collectedById is required
        if (!collectedById) {
            setCollectedByError('Please select a collection agent');
            return;
        }

        const payload: any = {
            shopId: shop.shopId,
            orderId: (firstOrder as any)?.orderId || (firstOrder as any)?.orderID
                || (shop.orders?.[0] as any)?.orderId || (shop.orders?.[0] as any)?.orderID,
            amountCollected: parseFloat(amountCollected) || 0,
            paymentMode,
            source,
            collectedById: parseInt(collectedById),
            ...(source === 'Vehicle' && vehicleId ? { vehicleId: parseInt(vehicleId) } : {}),
            billNumber: billNumber || undefined,
            notes: notes || undefined,
            collectedAt: collectedAt ? new Date(collectedAt).toISOString() : undefined,
        };
        onSubmit(payload as CollectionInput);
    };

    const isEditMode = Boolean(record);
    const isVerified = record?.status === 'Verified';
    const totalAmount = Number(shop?.totalAmount ?? 0);
    const totalCollected = Number(shop?.totalCollected ?? 0);
    const pendingAmount = Number(shop?.pendingAmount ?? 0);

    const originalRecordAmount = isEditMode ? Number(record?.amountCollected || 0) : 0;
    const effectivePendingAmount = Math.max(0, pendingAmount + originalRecordAmount);
    const inputCollectedValue = parseFloat(amountCollected) || 0;
    const remainingAfterThis = Math.max(0, effectivePendingAmount - inputCollectedValue);

    return (
        // The form sits between the Paper and DialogContent, so it has to carry the
        // flex column itself — otherwise the content grows past the viewport and the
        // Cancel/Save actions end up below the fold, unreachable.
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth={isMobile ? 'xs' : 'sm'}
            fullWidth
            PaperProps={{ sx: { bgcolor: 'background.paper', maxHeight: 'calc(100% - 64px)' } }}
        >
            <Box
                component='form'
                onSubmit={handleSubmit}
                sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}
            >
                <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600, px: { xs: 2, sm: 3 }, pb: 1 }}>
                    {isVerified ? '📜 View Collection Receipt' : isEditMode ? '✏️ Edit Collection Payment' : '💰 Record Collection'}
                    {shop?.collectionStatus && !isEditMode && (
                        <Chip
                            label={shop.collectionStatus}
                            color={collectionStatusColor(shop.collectionStatus) as any}
                            size='small'
                            sx={{ ml: 1.5, verticalAlign: 'middle' }}
                        />
                    )}
                </DialogTitle>

                <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2, flex: 1, minHeight: 0, overflowY: 'auto' }}>
                    <Box sx={{ display: 'grid', gap: 2, pt: 1 }}>

                        {/* ── Order Summary Banner ── */}
                        <Box
                            sx={{
                                p: 2, borderRadius: 2,
                                bgcolor: 'action.hover',
                                border: '1px solid', borderColor: 'divider',
                                display: 'grid',
                                gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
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
                                    {shop?.totalAmount === null || shop?.totalAmount === undefined
                                        ? 'N/A'
                                        : `₹${Number(totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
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

                        <Divider sx={{ borderColor: 'divider' }} />

                        {/* Verified payments are a reconciled financial fact — locked here.
                            Unverify it from the Collections page to make it editable again. */}
                        {isVerified && (
                            <Box
                                sx={{
                                    display: 'flex', alignItems: 'flex-start', gap: 1,
                                    p: 1.5, borderRadius: 2,
                                    bgcolor: (theme) => alpha(theme.palette.info.main, 0.08),
                                    border: '1px solid', borderColor: 'info.main',
                                }}
                            >
                                <LockIcon fontSize='small' sx={{ color: 'info.main', mt: 0.25 }} />
                                <Typography variant='body2' sx={{ color: 'info.main' }}>
                                    This payment is verified and locked. To edit it, unverify it from the Collections page first.
                                </Typography>
                            </Box>
                        )}

                        {/* ── SOURCE SECTION ── */}
                        {fromDelivery ? (
                            /* ── Delivery Route: driver collected from shop; office will collect from driver ── */
                            <Box sx={{ display: 'grid', gap: 1.5 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <LocalShippingIcon fontSize='small' sx={{ color: 'info.main' }} />
                                    <Typography variant='body2' fontWeight={600}>Via Driver</Typography>
                                    <Chip label='Vehicle' size='small' color='info' sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700 }} />
                                </Box>

                                {/* Driver info — always shown, sourced from the order */}
                                <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1.5, border: '1px solid', borderColor: 'divider' }}>
                                    <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 0.5, fontWeight: 600 }}>
                                        Collected By
                                    </Typography>
                                    {driverDisplayName || orderDriverId ? (
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <PersonIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                                                <Typography variant='body2' fontWeight={600}>
                                                    {driverDisplayName || '—'}
                                                </Typography>
                                            </Box>
                                            {vehicleRegNo && (
                                                <Chip
                                                    label={vehicleRegNo}
                                                    size='small'
                                                    icon={<LocalShippingIcon sx={{ fontSize: '12px !important' }} />}
                                                    sx={{ height: 20, fontSize: '0.65rem', fontWeight: 800, bgcolor: 'action.hover', color: 'info.light', borderRadius: 1 }}
                                                />
                                            )}
                                        </Box>
                                    ) : (
                                        <Typography variant='body2' color='text.disabled'>
                                            No driver assigned to this order
                                        </Typography>
                                    )}
                                </Box>
                            </Box>
                        ) : (
                            /* ── Collections Page: Shop Directly | Driver toggle ── */
                            <Box sx={{ display: 'grid', gap: 1.5 }}>
                                {!isVerified && (
                                    <ToggleButtonGroup
                                        value={source}
                                        exclusive
                                        onChange={handleSourceChange}
                                        size='small'
                                        sx={{ width: '100%' }}
                                    >
                                        <ToggleButton
                                            value='Shop'
                                            sx={{
                                                flex: 1,
                                                textTransform: 'none',
                                                fontWeight: 700,
                                                gap: 1,
                                                '&.Mui-selected': { bgcolor: 'primary.dark', color: 'primary.contrastText' },
                                            }}
                                        >
                                            <StoreIcon fontSize='small' />
                                            Shop Directly
                                        </ToggleButton>
                                        <ToggleButton
                                            value='Vehicle'
                                            sx={{
                                                flex: 1,
                                                textTransform: 'none',
                                                fontWeight: 700,
                                                gap: 1,
                                                '&.Mui-selected': { bgcolor: 'info.dark', color: 'info.contrastText' },
                                            }}
                                        >
                                            <LocalShippingIcon fontSize='small' />
                                            Driver
                                        </ToggleButton>
                                    </ToggleButtonGroup>
                                )}

                                {/* Show current source as read-only chip when verified */}
                                {isVerified && (
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        {source === 'Shop'
                                            ? <><StoreIcon fontSize='small' sx={{ color: 'primary.main' }} /><Typography variant='body2' fontWeight={600}>Shop Directly</Typography></>
                                            : <><LocalShippingIcon fontSize='small' sx={{ color: 'info.main' }} /><Typography variant='body2' fontWeight={600}>Driver</Typography></>
                                        }
                                        <Chip label={source === 'Shop' ? 'Shop' : 'Vehicle'} size='small' color={source === 'Shop' ? 'primary' : 'info'} sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700 }} />
                                    </Box>
                                )}

                                {/* ── Shop Directly: Collected By dropdown ── */}
                                {source === 'Shop' && (
                                    <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1.5, border: '1px solid', borderColor: collectedByError ? 'error.main' : 'divider' }}>
                                        <Typography variant='caption' color={collectedByError ? 'error' : 'text.secondary'} sx={{ display: 'block', mb: 0.75, fontWeight: 600 }}>
                                            Collected By *
                                        </Typography>
                                        <FormControl fullWidth size='small' disabled={isVerified} error={Boolean(collectedByError)}>
                                            <InputLabel>Collected By</InputLabel>
                                            <Select
                                                value={collectedById}
                                                label='Collected By'
                                                onChange={e => {
                                                    setCollectedById(e.target.value);
                                                    setCollectedByError('');
                                                }}
                                                size='small'
                                            >
                                                <MenuItem value=''>
                                                    <em>— Select Agent —</em>
                                                </MenuItem>
                                                {users.filter((u: any) => ['admin', 'manager', 'owner', 'collection'].includes(u.role?.toLowerCase?.())).map((u: any) => (
                                                    <MenuItem key={u.id} value={String(u.id)}>
                                                        {u.firstName} {u.lastName}
                                                        {u.role ? ` (${u.role})` : ''}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                        {collectedByError && (
                                            <Typography variant='caption' color='error' sx={{ display: 'block', mt: 0.5 }}>
                                                {collectedByError}
                                            </Typography>
                                        )}
                                    </Box>
                                )}

                                {/* ── Driver tab: show driver + vehicle from order ── */}
                                {source === 'Vehicle' && (
                                    <Box sx={{ display: 'grid', gap: 2 }}>
                                        {/* Collector (Driver) Selector */}
                                        <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1.5, border: '1px solid', borderColor: collectedByError ? 'error.main' : 'divider' }}>
                                            <Typography variant='caption' color={collectedByError ? 'error' : 'text.secondary'} sx={{ display: 'block', mb: 0.75, fontWeight: 600 }}>
                                                Collected By (Driver) *
                                            </Typography>
                                            <FormControl fullWidth size='small' disabled={isVerified} error={Boolean(collectedByError)}>
                                                <InputLabel>Select Driver</InputLabel>
                                                <Select
                                                    value={collectedById}
                                                    label='Select Driver'
                                                    onChange={e => {
                                                        setCollectedById(e.target.value);
                                                        setCollectedByError('');
                                                    }}
                                                    size='small'
                                                >
                                                    {users.filter((u: any) => u.role?.toLowerCase() === 'driver').map((u: any) => (
                                                        <MenuItem key={u.id} value={String(u.id)}>
                                                            {u.firstName} {u.lastName}
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                            {collectedByError && (
                                                <Typography variant='caption' color='error' sx={{ display: 'block', mt: 0.5 }}>
                                                    {collectedByError}
                                                </Typography>
                                            )}
                                        </Box>

                                        {/* Vehicle Selector */}
                                        <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1.5, border: '1px solid', borderColor: 'divider' }}>
                                            <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 0.75, fontWeight: 600 }}>
                                                Vehicle Account
                                            </Typography>
                                            <FormControl fullWidth size='small' disabled={isVerified}>
                                                <InputLabel>Select Vehicle</InputLabel>
                                                <Select
                                                    value={vehicleId}
                                                    label='Select Vehicle'
                                                    onChange={e => setVehicleId(e.target.value)}
                                                    size='small'
                                                >
                                                    <MenuItem value=''>
                                                        <em>— None —</em>
                                                    </MenuItem>
                                                    {vehicles.map((v: any) => (
                                                        <MenuItem key={v.id} value={String(v.id)}>
                                                            {v.registrationNumber} {v.vehicleType ? `· ${v.vehicleType}` : ''}
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                        </Box>
                                    </Box>
                                )}
                            </Box>
                        )}

                        {/* ── Amount ── */}
                        <TextField
                            required
                            label='Amount Collected (₹)'
                            type='number'
                            fullWidth
                            size='small'
                            value={amountCollected}
                            onChange={e => setAmountCollected(e.target.value)}
                            inputProps={{ min: 0.01, step: 0.01 }}
                            disabled={isVerified}
                            InputProps={{
                                startAdornment: <InputAdornment position='start'><Typography sx={{ color: 'text.secondary', fontWeight: 700 }}>₹</Typography></InputAdornment>,
                                sx: { fontWeight: 700, fontSize: '1.2rem' },
                                readOnly: isVerified,
                            }}
                        />

                        {/* ── Payment Mode ── */}
                        <FormControl fullWidth required disabled={isVerified}>
                            <InputLabel>Payment Mode</InputLabel>
                            <Select
                                value={paymentMode}
                                label='Payment Mode'
                                onChange={e => setPaymentMode(e.target.value as CollectionInput['paymentMode'])}
                                size='small'
                            >
                                {PAYMENT_MODES.map(m => (
                                    <MenuItem key={m} value={m}>{m}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* ── Bill No ── */}
                        <TextField
                            label='Bill No (optional)'
                            fullWidth
                            size='small'
                            value={billNumber}
                            onChange={e => setBillNumber(e.target.value)}
                            disabled={isVerified}
                            InputProps={{ readOnly: isVerified }}
                        />

                        {/* ── Collected At ── */}
                        <AppDateTimePicker
                            label='Collection Date & Time'
                            fullWidth
                            size='small'
                            value={collectedAt}
                            onChange={setCollectedAt}
                            disabled={isVerified}
                            readOnly={isVerified}
                        />

                        {/* ── Notes ── */}
                        <TextField
                            label='Notes (optional)'
                            fullWidth
                            size='small'
                            multiline
                            rows={2}
                            value={notes}
                            onChange={e => setNotes(e.target.value)}
                            disabled={isVerified}
                            InputProps={{ readOnly: isVerified }}
                        />

                        {/* ── Remaining Balance Preview ── */}
                        <Box
                            sx={(theme) => ({
                                p: 2,
                                borderRadius: 2,
                                bgcolor: remainingAfterThis <= 0
                                    ? alpha(theme.palette.success.main, 0.08)
                                    : alpha(theme.palette.warning.main, 0.08),
                                border: '1px solid',
                                borderColor: remainingAfterThis <= 0
                                    ? alpha(theme.palette.success.main, 0.2)
                                    : alpha(theme.palette.warning.main, 0.2),
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                mt: 1,
                            })}
                        >
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                                <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase' }}>
                                    Balance Summary
                                </Typography>
                                {remainingAfterThis <= 0 && (
                                    <Chip label='Fully Settled' size='small' color='success' sx={{ height: 18, fontSize: '0.6rem', fontWeight: 800 }} />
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

                <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
                    <Button onClick={onClose} disabled={isSubmitting} sx={{ textTransform: 'none', width: { xs: '100%', sm: 'auto' } }}>
                        Cancel
                    </Button>
                    {!isVerified && (
                        <Button
                            type='submit'
                            variant='contained'
                            color='success'
                            disabled={isSubmitting || !amountCollected || parseFloat(amountCollected) <= 0 || !collectedById}
                            sx={{ textTransform: 'none', fontWeight: 700, width: { xs: '100%', sm: 'auto' } }}
                            title={!collectedById ? 'Please select a collection agent' : undefined}
                        >
                            {isSubmitting ? 'Saving…' : isEditMode ? 'Save Changes' : 'Record Payment'}
                        </Button>
                    )}
                </DialogActions>
            </Box>
        </Dialog>
    );
};

export default CollectionForm;

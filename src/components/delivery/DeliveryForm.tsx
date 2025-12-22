import { useState, useEffect, type FC } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Box,
    Typography,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Paper,
} from '@mui/material';
import type { Delivery, HenDelivery } from '../../types/delivery';
import { henTypesMock } from '../../mock/HenTypesMock';

interface DeliveryFormProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (delivery: Delivery) => void;
    initialData?: Delivery;
}

const DeliveryForm: FC<DeliveryFormProps> = ({ open, onClose, onSubmit, initialData }) => {
    const [orderID, setOrderID] = useState('');
    const [shopName, setShopName] = useState('');
    const [henDeliveries, setHenDeliveries] = useState<HenDelivery[]>([
        { henType: 'broiler', quantity: 0, totalWeightKg: 0 },
        { henType: 'layer', quantity: 0, totalWeightKg: 0 },
        { henType: 'countryHen', quantity: 0, totalWeightKg: 0 },
    ]);
    const [amountReceived, setAmountReceived] = useState<number>(0);
    const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Bank Transfer' | 'Online' | 'Credit/Pending'>('Cash');

    // Helper function to ensure all hen types are present
    const ensureAllHenTypes = (deliveries: HenDelivery[]): HenDelivery[] => {
        const defaultTypes: HenDelivery[] = [
            { henType: 'broiler', quantity: 0, totalWeightKg: 0 },
            { henType: 'layer', quantity: 0, totalWeightKg: 0 },
            { henType: 'countryHen', quantity: 0, totalWeightKg: 0 },
        ];

        return defaultTypes.map(defaultDelivery => {
            const existing = deliveries.find(d => d.henType === defaultDelivery.henType);
            return existing || defaultDelivery;
        });
    };

    useEffect(() => {
        if (initialData) {
            setOrderID(initialData.orderID);
            setShopName(initialData.shopName);
            // Ensure all hen types are present, even if some are missing from initialData
            setHenDeliveries(ensureAllHenTypes(initialData.henDeliveries));
            setAmountReceived(initialData.amountReceived);
            setPaymentMethod(initialData.paymentMethod);
        } else {
            setOrderID('');
            setShopName('');
            setHenDeliveries([
                { henType: 'broiler', quantity: 0, totalWeightKg: 0 },
                { henType: 'layer', quantity: 0, totalWeightKg: 0 },
                { henType: 'countryHen', quantity: 0, totalWeightKg: 0 },
            ]);
            setAmountReceived(0);
            setPaymentMethod('Cash');
        }
    }, [open, initialData]);

    const handleHenDeliveryChange = (index: number, field: keyof HenDelivery, value: string | number) => {
        const updated = [...henDeliveries];
        if (field === 'quantity' || field === 'totalWeightKg') {
            updated[index][field] = Number(value);
        } else if (field === 'henType') {
            updated[index][field] = value as 'broiler' | 'layer' | 'countryHen';
        }
        setHenDeliveries(updated);
    };

    const handleSubmit = () => {
        if (!orderID || !shopName) {
            alert('Please fill in Order ID and Shop Name');
            return;
        }

        const delivery: Delivery = {
            orderID,
            shopName,
            henDeliveries,
            amountReceived,
            paymentMethod,
            deliveryDate: initialData?.deliveryDate || new Date().toISOString(),
            status: initialData?.status || 'In Progress',
        };

        onSubmit(delivery);
        onClose();
    };

    const getHenTypeName = (henType: string) =>
        henTypesMock.find((ht) => ht.code === henType)?.name || henType;

    return (
        <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
            <DialogTitle>
                {initialData ? 'Edit Delivery' : 'Add New Delivery'}
            </DialogTitle>

            <DialogContent sx={{ pt: 2 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
                    <TextField
                        label='Order ID'
                        value={orderID}
                        onChange={(e) => setOrderID(e.target.value)}
                        fullWidth
                        size='small'
                    />
                    <TextField
                        label='Shop Name'
                        value={shopName}
                        onChange={(e) => setShopName(e.target.value)}
                        fullWidth
                        size='small'
                    />
                </Box>

                {/* Poultry Metrics Section */}
                <Box sx={{ mb: 3 }}>
                    <Typography variant='h6' sx={{ mb: 2, fontWeight: 600 }}>
                        Poultry Metrics (All Hen Types)
                    </Typography>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {henDeliveries.map((delivery, index) => (
                            <Paper key={delivery.henType} sx={{ p: 2, backgroundColor: '#f5f5f5' }}>
                                <Typography variant='subtitle2' sx={{ fontWeight: 600, mb: 1.5 }}>
                                    {getHenTypeName(delivery.henType)}
                                </Typography>

                                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                                    <TextField
                                        label='Count (Qty)'
                                        type='number'
                                        size='small'
                                        value={delivery.quantity}
                                        onChange={(e) =>
                                            handleHenDeliveryChange(index, 'quantity', e.target.value)
                                        }
                                        inputProps={{ min: 0 }}
                                        fullWidth
                                    />
                                    <TextField
                                        label='Total Weight (kg)'
                                        type='number'
                                        size='small'
                                        value={delivery.totalWeightKg}
                                        onChange={(e) =>
                                            handleHenDeliveryChange(index, 'totalWeightKg', e.target.value)
                                        }
                                        inputProps={{ min: 0, step: 0.1 }}
                                        fullWidth
                                    />
                                </Box>
                            </Paper>
                        ))}
                    </Box>
                </Box>

                {/* Financials & Payment Section */}
                <Box>
                    <Typography variant='h6' sx={{ mb: 2, fontWeight: 600 }}>
                        Financials & Payment
                    </Typography>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label='Amount Received'
                            type='number'
                            size='small'
                            value={amountReceived}
                            onChange={(e) => setAmountReceived(Number(e.target.value))}
                            inputProps={{ min: 0, step: 0.01 }}
                            fullWidth
                            slotProps={{
                                input: {
                                    startAdornment: '₹',
                                },
                            }}
                        />

                        <FormControl fullWidth size='small'>
                            <InputLabel>Payment Method</InputLabel>
                            <Select
                                value={paymentMethod}
                                label='Payment Method'
                                onChange={(e) => setPaymentMethod(e.target.value as 'Cash' | 'Bank Transfer' | 'Online' | 'Credit/Pending')}
                            >
                                <MenuItem value='Cash'>Cash</MenuItem>
                                <MenuItem value='Bank Transfer'>Bank Transfer</MenuItem>
                                <MenuItem value='Online'>Online</MenuItem>
                                <MenuItem value='Credit/Pending'>Credit/Pending</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>
                </Box>
            </DialogContent>

            <DialogActions sx={{ p: 2, pt: 0 }}>
                <Button onClick={onClose} variant='outlined'>
                    Cancel
                </Button>
                <Button onClick={handleSubmit} variant='contained' color='success'>
                    {initialData ? 'Update' : 'Add'} Delivery
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default DeliveryForm;

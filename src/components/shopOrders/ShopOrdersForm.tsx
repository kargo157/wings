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
    Typography,
    Box,
    Stack,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { v4 as uuidv4 } from 'uuid';
import type { Order, OrderDetails } from '../../types/order';
import { shopMockData as mockShops } from '../../mock/ShopMock';

interface ShopOrdersFormProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (order: Order) => void;
    initialData?: Order;
}

const emptyOrderDetails: OrderDetails = {
    henType: 'boiler',
    birdCount: undefined,
    weightKg: undefined,
};

export default function ShopOrdersForm({ open, onClose, onSubmit, initialData }: ShopOrdersFormProps) {
    const [formData, setFormData] = useState<Order>({
        orderID: '',
        shopName: '',
        shopCode: '',
        status: 'In Progress',
        orderDate: new Date().toISOString(),
        scheduledDeliveryDate: '',
        orderDetails: [{ ...emptyOrderDetails }],
    });

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
            setFormData({
                orderID: uuidv4(),
                shopName: '',
                shopCode: '',
                status: 'In Progress',
                orderDate: new Date().toISOString(),
                scheduledDeliveryDate: '',
                orderDetails: [{ ...emptyOrderDetails }],
            });
        }
    }, [initialData, open]);

    const handleShopChange = (value: string) => {
        const selectedShop = mockShops.find((shop) => shop.name === value);
        setFormData((prev) => ({
            ...prev,
            shopName: value,
            shopCode: selectedShop?.code || '',
        }));
    };

    const handleOrderDetailsChange = (index: number, field: keyof OrderDetails, value: number | undefined | 'boiler' | 'lingapuram') => {
        setFormData((prev) => {
            const newOrderDetails = [...prev.orderDetails];
            newOrderDetails[index] = {
                ...newOrderDetails[index],
                [field]: value,
            };
            return { ...prev, orderDetails: newOrderDetails };
        });
    };

    const handleSubmit = () => {
        if (!formData.shopName || !formData.shopCode) {
            alert('Please select a shop');
            return;
        }
        if (!formData.scheduledDeliveryDate) {
            alert('Please select a scheduled delivery date');
            return;
        }
        onSubmit(formData);
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
            <DialogTitle>{initialData ? 'Edit Shop Order' : 'Add Shop Order'}</DialogTitle>
            <DialogContent>
                <Stack spacing={3} sx={{ mt: 1 }}>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        {/* Shop Selection */}
                        <FormControl fullWidth>
                            <InputLabel id='shop-select-label'>Shop Name</InputLabel>
                            <Select
                                labelId='shop-select-label'
                                value={formData.shopName}
                                onChange={(e) => handleShopChange(e.target.value)}
                                label='Shop Name'
                            >
                                {mockShops.map((shop) => (
                                    <MenuItem key={shop.code} value={shop.name}>
                                        {shop.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* Shop Code (Read-only) */}
                        <TextField
                            fullWidth
                            label='Shop Code'
                            value={formData.shopCode}
                            disabled
                        />
                    </Box>

                    {/* Dates */}
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <DatePicker
                            label='Order Date'
                            value={new Date(formData.orderDate)}
                            onChange={(date) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    orderDate: date?.toISOString() || new Date().toISOString(),
                                }))
                            }
                            slotProps={{
                                textField: {
                                    fullWidth: true,
                                },
                            }}
                        />

                        <DatePicker
                            label='Scheduled Delivery Date'
                            value={formData.scheduledDeliveryDate ? new Date(formData.scheduledDeliveryDate) : null}
                            onChange={(date) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    scheduledDeliveryDate: date?.toISOString() || '',
                                }))
                            }
                            slotProps={{
                                textField: {
                                    fullWidth: true,
                                },
                            }}
                        />
                    </Box>

                    {/* Status */}
                    <FormControl fullWidth>
                        <InputLabel>Status</InputLabel>
                        <Select
                            value={formData.status}
                            onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value as Order['status'] }))}
                            label='Status'
                        >
                            <MenuItem value='In Progress'>In Progress</MenuItem>
                            <MenuItem value='In Transit'>In Transit</MenuItem>
                            <MenuItem value='Delivered'>Delivered</MenuItem>
                            <MenuItem value='Cancelled'>Cancelled</MenuItem>
                        </Select>
                    </FormControl>

                    {/* Order Details */}
                    <Box>
                        <Typography variant='h6' gutterBottom>
                            Order Details
                        </Typography>

                        <Stack spacing={2}>
                            {/* Boiler Details */}
                            <Box sx={{ border: '1px solid #ddd', borderRadius: 1, p: 2, bgcolor: '#f9f9f9' }}>
                                <Typography variant='subtitle2' sx={{ mb: 2, fontWeight: 600 }}>
                                    Boiler
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <TextField
                                        label='Bird Count'
                                        type='number'
                                        value={
                                            formData.orderDetails.find((d) => d.henType === 'boiler')?.birdCount || ''
                                        }
                                        onChange={(e) => {
                                            const boilerIndex = formData.orderDetails.findIndex(
                                                (d) => d.henType === 'boiler',
                                            );
                                            if (boilerIndex >= 0) {
                                                handleOrderDetailsChange(
                                                    boilerIndex,
                                                    'birdCount',
                                                    e.target.value ? Number(e.target.value) : undefined,
                                                );
                                            } else {
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    orderDetails: [
                                                        ...prev.orderDetails,
                                                        {
                                                            henType: 'boiler',
                                                            birdCount: e.target.value ? Number(e.target.value) : undefined,
                                                        },
                                                    ],
                                                }));
                                            }
                                        }}
                                    />
                                    <TextField
                                        label='Weight (Kg)'
                                        type='number'
                                        value={
                                            formData.orderDetails.find((d) => d.henType === 'boiler')?.weightKg || ''
                                        }
                                        onChange={(e) => {
                                            const boilerIndex = formData.orderDetails.findIndex(
                                                (d) => d.henType === 'boiler',
                                            );
                                            if (boilerIndex >= 0) {
                                                handleOrderDetailsChange(
                                                    boilerIndex,
                                                    'weightKg',
                                                    e.target.value ? Number(e.target.value) : undefined,
                                                );
                                            } else {
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    orderDetails: [
                                                        ...prev.orderDetails,
                                                        {
                                                            henType: 'boiler',
                                                            weightKg: e.target.value ? Number(e.target.value) : undefined,
                                                        },
                                                    ],
                                                }));
                                            }
                                        }}
                                    />
                                </Box>
                            </Box>

                            {/* Lingapuram Details */}
                            <Box sx={{ border: '1px solid #ddd', borderRadius: 1, p: 2, bgcolor: '#f9f9f9' }}>
                                <Typography variant='subtitle2' sx={{ mb: 2, fontWeight: 600 }}>
                                    Lingapuram
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <TextField
                                        label='Bird Count'
                                        type='number'
                                        value={
                                            formData.orderDetails.find((d) => d.henType === 'lingapuram')?.birdCount || ''
                                        }
                                        onChange={(e) => {
                                            const lingaparamIndex = formData.orderDetails.findIndex(
                                                (d) => d.henType === 'lingapuram',
                                            );
                                            if (lingaparamIndex >= 0) {
                                                handleOrderDetailsChange(
                                                    lingaparamIndex,
                                                    'birdCount',
                                                    e.target.value ? Number(e.target.value) : undefined,
                                                );
                                            } else {
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    orderDetails: [
                                                        ...prev.orderDetails,
                                                        {
                                                            henType: 'lingapuram',
                                                            birdCount: e.target.value ? Number(e.target.value) : undefined,
                                                        },
                                                    ],
                                                }));
                                            }
                                        }}
                                    />
                                    <TextField
                                        label='Weight (Kg)'
                                        type='number'
                                        value={
                                            formData.orderDetails.find((d) => d.henType === 'lingapuram')?.weightKg || ''
                                        }
                                        onChange={(e) => {
                                            const lingaparamIndex = formData.orderDetails.findIndex(
                                                (d) => d.henType === 'lingapuram',
                                            );
                                            if (lingaparamIndex >= 0) {
                                                handleOrderDetailsChange(
                                                    lingaparamIndex,
                                                    'weightKg',
                                                    e.target.value ? Number(e.target.value) : undefined,
                                                );
                                            } else {
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    orderDetails: [
                                                        ...prev.orderDetails,
                                                        {
                                                            henType: 'lingapuram',
                                                            weightKg: e.target.value ? Number(e.target.value) : undefined,
                                                        },
                                                    ],
                                                }));
                                            }
                                        }}
                                    />
                                </Box>
                            </Box>
                        </Stack>
                    </Box>
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={handleSubmit} variant='contained' color='primary'>
                    {initialData ? 'Update' : 'Add'} Order
                </Button>
            </DialogActions>
        </Dialog>
    );
}
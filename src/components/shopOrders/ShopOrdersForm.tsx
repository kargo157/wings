import React, { useState, useEffect } from 'react';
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
    IconButton,
    Typography,
    Box,
    Stack,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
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
        status: 'Processing',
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
                status: 'Processing',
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

    const addOrderDetails = () => {
        setFormData((prev) => ({
            ...prev,
            orderDetails: [...prev.orderDetails, { ...emptyOrderDetails }],
        }));
    };

    const removeOrderDetails = (index: number) => {
        setFormData((prev) => ({
            ...prev,
            orderDetails: prev.orderDetails.filter((_, i) => i !== index),
        }));
    };

    const handleSubmit = () => {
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
                            <InputLabel>Shop Name</InputLabel>
                            <Select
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
                            <MenuItem value='Processing'>Processing</MenuItem>
                            <MenuItem value='in-transit'>In Transit</MenuItem>
                            <MenuItem value='delivered'>Delivered</MenuItem>
                            <MenuItem value='cancelled'>Cancelled</MenuItem>
                        </Select>
                    </FormControl>

                    {/* Order Details */}
                    <Box>
                        <Typography variant='h6' gutterBottom>
                            Order Details
                            <IconButton
                                color='primary'
                                onClick={addOrderDetails}
                                sx={{ ml: 1 }}
                            >
                                <AddIcon />
                            </IconButton>
                        </Typography>

                        <Stack spacing={2}>
                            {formData.orderDetails.map((detail, index) => (
                                <Box key={index} sx={{ display: 'flex', gap: 2 }}>
                                    <FormControl sx={{ flex: 1 }}>
                                        <InputLabel>Hen Type</InputLabel>
                                        <Select
                                            value={detail.henType}
                                            onChange={(e) =>
                                                handleOrderDetailsChange(index, 'henType', e.target.value)
                                            }
                                            label='Hen Type'
                                        >
                                            <MenuItem value='boiler'>Boiler</MenuItem>
                                            <MenuItem value='lingapuram'>Lingapuram</MenuItem>
                                        </Select>
                                    </FormControl>

                                    <TextField
                                        sx={{ flex: 1 }}
                                        label='Bird Count'
                                        type='number'
                                        value={detail.birdCount || ''}
                                        onChange={(e) =>
                                            handleOrderDetailsChange(
                                                index,
                                                'birdCount',
                                                e.target.value ? Number(e.target.value) : undefined,
                                            )
                                        }
                                    />

                                    <TextField
                                        sx={{ flex: 1 }}
                                        label='Weight (Kg)'
                                        type='number'
                                        value={detail.weightKg || ''}
                                        onChange={(e) =>
                                            handleOrderDetailsChange(
                                                index,
                                                'weightKg',
                                                e.target.value ? Number(e.target.value) : undefined,
                                            )
                                        }
                                    />

                                    {formData.orderDetails.length > 1 && (
                                        <IconButton
                                            color='error'
                                            onClick={() => removeOrderDetails(index)}
                                        >
                                            <DeleteIcon />
                                        </IconButton>
                                    )}
                                </Box>
                            ))}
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
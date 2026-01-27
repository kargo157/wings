import { useState, type FC, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Box,
    TextField,
} from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import {
    useGetApiOrders,
    getGetApiOrdersQueryKey,
} from '../../api/generated/orders/orders';
import {
    usePostApiDeliveries,
    usePutApiDeliveriesId,
    getGetApiDeliveriesQueryKey,
} from '../../api/generated/deliveries/deliveries';
import { useGetApiVehicles } from '../../api/generated/vehicles/vehicles';
import { useGetApiUsersId } from '../../api/generated/users/users';
import { useGetApiPoultryOrders } from '../../api/generated/poultry-orders/poultry-orders';
import type { Delivery } from '../../api/generated/models';

interface DeliveryFormProps {
    open: boolean;
    onClose: () => void;
    delivery?: Delivery | null;
}

const DeliveryForm: FC<DeliveryFormProps> = ({ open, onClose, delivery }) => {
    const queryClient = useQueryClient();
    const isEdit = !!delivery;

    const { data: ordersData } = useGetApiOrders();
    const { data: poultryOrdersData } = useGetApiPoultryOrders();
    const { data: vehiclesData } = useGetApiVehicles();
    const { data: userDataResponse } = useGetApiUsersId(1, { query: { retry: false } });

    const [vehicleId, setVehicleId] = useState<string>('');
    const [driverId, setDriverId] = useState<string>('');
    const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
    const [poultryOrderIds, setPoultryOrderIds] = useState<number[]>([]);
    const [deliveryDate, setDeliveryDate] = useState<string>('');
    const [plannedWeight, setPlannedWeight] = useState<number>(0);
    const [plannedHens, setPlannedHens] = useState<number>(0);

    const { mutate: createDelivery, isPending: isCreating } = usePostApiDeliveries({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiDeliveriesQueryKey() });
                queryClient.invalidateQueries({ queryKey: getGetApiOrdersQueryKey() });
                onClose();
                resetForm();
            },
        },
    });

    const { mutate: updateDelivery, isPending: isUpdating } = usePutApiDeliveriesId({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiDeliveriesQueryKey() });
                queryClient.invalidateQueries({ queryKey: getGetApiOrdersQueryKey() });
                onClose();
                resetForm();
            },
        },
    });

    const isPending = isCreating || isUpdating;

    const resetForm = () => {
        setVehicleId('');
        setDriverId('');
        setSelectedOrderIds([]);
        setPoultryOrderIds([]);
        setDeliveryDate('');
        setPlannedWeight(0);
        setPlannedHens(0);
    };

    useEffect(() => {
        if (open && delivery) {
            setVehicleId(delivery.vehicleId ? String(delivery.vehicleId) : '');
            setDriverId(delivery.driverId ? String(delivery.driverId) : '');
            setSelectedOrderIds(delivery.totalShopOrderIds || []);
            setPoultryOrderIds(delivery.totalPoultryOrderIds || []);
            setDeliveryDate(delivery.deliveryDate ? delivery.deliveryDate.split('T')[0] : '');
            setPlannedWeight(delivery.totalPlannedWeight || 0);
            setPlannedHens(delivery.totalPlannedHens || 0);
        } else if (!open) {
            resetForm();
        }
    }, [open, delivery]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!vehicleId || !driverId || selectedOrderIds.length === 0) {
            alert('Please fill in all fields');
            return;
        }

        const data = {
            vehicleId: vehicleId,
            driverId: driverId,
            shopOrderIds: selectedOrderIds,
            poultryOrderIds: poultryOrderIds,
            deliveryDate: deliveryDate ? new Date(deliveryDate).toISOString() : undefined,
            totalPlannedWeight: plannedWeight,
            totalPlannedHens: plannedHens,
            plannedWeight: plannedWeight, // For validation compatibility
        } as any;

        if (isEdit && delivery?.id) {
            updateDelivery({
                id: delivery.id,
                data,
            });
        } else {
            createDelivery({
                data,
            });
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
            <form onSubmit={handleSubmit}>
                <DialogTitle>{isEdit ? 'Edit Delivery Route' : 'Create New Delivery Route'}</DialogTitle>
                <DialogContent>
                    <Box sx={{ display: 'grid', gap: 2, py: 2 }}>
                        <FormControl fullWidth required>
                            <InputLabel>Vehicle</InputLabel>
                            <Select
                                value={vehicleId}
                                label='Vehicle'
                                onChange={(e) => setVehicleId(e.target.value)}
                            >
                                {vehiclesData?.data?.map((v) => (
                                    <MenuItem key={v.id} value={String(v.id)}>
                                        {v.registrationNumber} - {v.vehicleType}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <FormControl fullWidth required>
                            <InputLabel>Driver</InputLabel>
                            <Select
                                value={driverId}
                                label='Driver'
                                onChange={(e) => setDriverId(e.target.value)}
                            >
                                {userDataResponse?.data && (
                                    <MenuItem value={String(userDataResponse.data.id)}>
                                        {userDataResponse.data.fullName || userDataResponse.data.username}
                                    </MenuItem>
                                )}
                            </Select>
                        </FormControl>
                        <TextField
                            label="Delivery Date"
                            type="date"
                            value={deliveryDate}
                            onChange={(e) => setDeliveryDate(e.target.value)}
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                            required
                        />
                        <FormControl fullWidth required>
                            <InputLabel>Source Farms (Poultry Orders)</InputLabel>
                            <Select
                                multiple
                                value={poultryOrderIds}
                                label='Source Farms (Poultry Orders)'
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setPoultryOrderIds(typeof val === 'string' ? val.split(',').map(Number) : val as number[]);
                                }}
                            >
                                {poultryOrdersData?.data?.map((po) => (
                                    <MenuItem key={po.id} value={po.id}>
                                        {po.poultryOrderCode} - {po.poultryFarmName} ({po.status})
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <FormControl fullWidth required>
                            <InputLabel>Shop Orders</InputLabel>
                            <Select
                                multiple
                                value={selectedOrderIds}
                                label='Shop Orders'
                                onChange={(e) => {
                                    const ids = typeof e.target.value === 'string' ? [e.target.value] : e.target.value;
                                    setSelectedOrderIds(ids);

                                    // Auto-calculate weights/hens when selection changes
                                    const selectedOrders = ordersData?.data?.filter(o => ids.includes(o.orderID || '')) || [];
                                    const weight = selectedOrders.reduce((sum, order) => sum + (order.plannedWeight || 0), 0);
                                    const hens = selectedOrders.reduce((sum, order) => sum + (order.henQuantity || 0), 0);

                                    setPlannedWeight(weight);
                                    setPlannedHens(hens);
                                }}
                            >
                                {ordersData?.data?.map((o) => (
                                    <MenuItem key={o.orderID} value={o.orderID || ''}>
                                        {o.orderCode} - {o.shopName}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                            <TextField
                                label="Total Planned Weight (kg)"
                                type="number"
                                value={plannedWeight}
                                onChange={(e) => setPlannedWeight(Number(e.target.value))}
                                fullWidth
                                required
                                helperText="Auto-calculated from orders"
                            />
                            <TextField
                                label="Total Planned Hens"
                                type="number"
                                value={plannedHens}
                                onChange={(e) => setPlannedHens(Number(e.target.value))}
                                fullWidth
                                required
                                helperText="Auto-calculated from orders"
                            />
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose} disabled={isPending}>
                        Cancel
                    </Button>
                    <Button
                        type='submit'
                        variant='contained'
                        color='primary'
                        disabled={isPending}
                    >
                        {isPending ? (isEdit ? 'Updating...' : 'Creating...') : (isEdit ? 'Update Delivery' : 'Create Delivery')}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default DeliveryForm;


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
    const { data: vehiclesData } = useGetApiVehicles();
    const { data: userDataResponse } = useGetApiUsersId(1, { query: { retry: false } });

    const [vehicleId, setVehicleId] = useState<string>('');
    const [driverId, setDriverId] = useState<string>('');
    const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);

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
    };

    useEffect(() => {
        if (open && delivery) {
            setVehicleId(delivery.vehicleId ? String(delivery.vehicleId) : '');
            setDriverId(delivery.driverId ? String(delivery.driverId) : '');
            setSelectedOrderIds(delivery.totalShopOrderIds || []);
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
        };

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
                        <FormControl fullWidth required>
                            <InputLabel>Shop Orders</InputLabel>
                            <Select
                                multiple
                                value={selectedOrderIds}
                                label='Shop Orders'
                                onChange={(e) => setSelectedOrderIds(typeof e.target.value === 'string' ? [e.target.value] : e.target.value)}
                            >
                                {ordersData?.data?.map((o) => (
                                    <MenuItem key={o.orderID} value={o.orderID || ''}>
                                        {o.orderCode} - {o.shopName}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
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


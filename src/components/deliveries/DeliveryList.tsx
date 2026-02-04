import { useState, useMemo } from 'react';
import {
    Box,
    Button,
    Chip,
    Typography,
    IconButton,
    Tooltip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import {
    DataGrid,
    type GridColDef,
    type GridRenderCellParams,
} from '@mui/x-data-grid';
import { useQueryClient } from '@tanstack/react-query';
import { useGetApiVehicles } from '../../api/generated/vehicles/vehicles';
import {
    useDeleteApiDeliveriesId,
    getGetApiDeliveriesQueryKey
} from '../../api/generated/deliveries/deliveries';
import { getGetApiOrdersQueryKey } from '../../api/generated/orders/orders';
import { getGetApiPoultryOrdersQueryKey } from '../../api/generated/poultry-orders/poultry-orders';
import type { Delivery, ShopOrderWithRelations, DeliveryHenDeliveriesItem } from '../../api/generated/models';
import DeliveryForm from './DeliveryForm';
import DeleteDelivery from './DeleteDelivery';

const statusColors = {
    'pending': 'info',
    'confirmed': 'info',
    'preparing': 'warning',
    'delivery_scheduled': 'warning',
    'out_for_delivery': 'info',
    'delivered': 'success',
    'cancelled': 'error',
    // New status from YAML if any
    'Completed': 'success',
} as const;

interface DeliveryListProps {
    deliveries: Delivery[];
    orders: ShopOrderWithRelations[];
}

export default function DeliveryList({ deliveries, orders }: DeliveryListProps) {
    const queryClient = useQueryClient();
    const { data: vehiclesData } = useGetApiVehicles();

    const [openAdd, setOpenAdd] = useState(false);
    const [editingDeliveryId, setEditingDeliveryId] = useState<string | null>(null);
    const [editingOrderId, setEditingOrderId] = useState<string | undefined>(undefined);

    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);

    const deleteMutation = useDeleteApiDeliveriesId({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiDeliveriesQueryKey() });
                queryClient.invalidateQueries({ queryKey: getGetApiOrdersQueryKey() });
                queryClient.invalidateQueries({ queryKey: getGetApiPoultryOrdersQueryKey() });
                setDeleteOpen(false);
                setSelectedDelivery(null);
            },
            onError: (error) => {
                console.error('Failed to delete delivery:', error);
            },
        },
    });

    const handleAddClose = () => {
        setOpenAdd(false);
        setEditingDeliveryId(null);
        setEditingOrderId(undefined);
    };

    const handleEdit = (delivery: Delivery) => {
        const order = orders.find(o => o.deliveryData?.id === delivery.id);
        setEditingDeliveryId(delivery.id || null);
        setEditingOrderId(order?.orderID);
        setOpenAdd(true);
    };

    const handleDeleteClick = (delivery: Delivery) => {
        setSelectedDelivery(delivery);
        setDeleteOpen(true);
    };

    const handleConfirmDelete = () => {
        if (selectedDelivery?.id) {
            deleteMutation.mutate({ id: selectedDelivery.id });
        }
    };

    const getVehicleReg = (vehicleId: number | null | undefined) => {
        if (!vehicleId) { return '-'; }
        const v = vehiclesData?.data?.find(veh => veh.id === vehicleId);
        return v ? v.registrationNumber : String(vehicleId);
    };

    // Helper to find order for a delivery
    const getOrderForDelivery = (deliveryId: string | undefined) => {
        if (!deliveryId) return undefined;
        return orders.find(o => o.deliveryData?.id === deliveryId);
    };

    const columns = useMemo<GridColDef[]>(
        () => [
            {
                field: 'orderCode',
                headerName: 'Order Code',
                width: 120,
                renderCell: (params: GridRenderCellParams<Delivery>) => {
                    const order = getOrderForDelivery(params.row.id);
                    return order?.orderCode || '-';
                }
            },
            {
                field: 'shopName',
                headerName: 'Shop Name',
                width: 180,
                renderCell: (params: GridRenderCellParams<Delivery>) => {
                    const order = getOrderForDelivery(params.row.id);
                    return order?.shopName || '-';
                }
            },
            {
                field: 'henDeliveries',
                headerName: 'Hen Deliveries',
                flex: 1,
                minWidth: 150,
                renderCell: (params: GridRenderCellParams<Delivery>) => {
                    const deliveries = params.row.henDeliveries;
                    if (!deliveries || deliveries.length === 0) {
                        return '-';
                    }

                    return (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, py: 0.5 }}>
                            {deliveries.map((delivery: DeliveryHenDeliveriesItem, index: number) => (
                                <Typography key={index} variant='body2' sx={{ whiteSpace: 'nowrap' }}>
                                    {`${delivery.henType}: ${delivery.quantity} qty, ${delivery.totalWeightKg}kg`}
                                </Typography>
                            ))}
                        </Box>
                    );
                },
            },
            {
                field: 'assignedVehicleId',
                headerName: 'Vehicle',
                width: 120,
                renderCell: (params: GridRenderCellParams<Delivery>) => {
                    const order = getOrderForDelivery(params.row.id);
                    const reg = getVehicleReg(order?.assignedVehicleId);
                    if (reg === '-') { return '-'; }
                    return (
                        <Chip
                            label={reg}
                            size='small'
                            variant='outlined'
                        />
                    );
                },
            },
            {
                field: 'status',
                headerName: 'Status',
                width: 120,
                renderCell: (params: GridRenderCellParams<Delivery, string>) => {
                    if (!params.value) { return null; }
                    // Fallback for new status values
                    const statusValue = (params.value as string).toLowerCase().replace(' ', '_') as keyof typeof statusColors;
                    const color = statusColors[statusValue] || 'default';
                    return (
                        <Chip
                            label={params.value}
                            color={color as 'success' | 'error' | 'warning' | 'info' | 'default'}
                            size='small'
                        />
                    );
                },
            },
            {
                field: 'amountReceived',
                headerName: 'Amount Received',
                width: 160,
                valueFormatter: (value: number | undefined) => value ? `₹${value.toLocaleString('en-IN')}` : '₹0',
            },
            {
                field: 'paymentMethod',
                headerName: 'Payment Method',
                width: 120,
                valueFormatter: (value: string | undefined) => value || '-',
                renderCell: (params: GridRenderCellParams) => <Typography variant='body2' sx={{ textTransform: 'capitalize' }}>{params.value}</Typography>,
            },
            {
                field: 'deliveryDate',
                headerName: 'Delivery Date',
                width: 180,
                valueFormatter: (value: string | undefined) => value || '',
                renderCell: (params: GridRenderCellParams) => {
                    if (!params.value) {
                        return '-';
                    }
                    const date = new Date(params.value as string);
                    return date.toLocaleString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                    });
                },
            },
            {
                field: 'actions',
                type: 'actions',
                headerName: 'Actions',
                width: 100,
                getActions: (params: GridRenderCellParams<Delivery>) => [
                    <Tooltip title='Edit Delivery' key='edit'>
                        <IconButton onClick={() => handleEdit(params.row)}>
                            <EditIcon />
                        </IconButton>
                    </Tooltip>,
                    <Tooltip title='Delete Delivery' key='delete'>
                        <IconButton onClick={() => handleDeleteClick(params.row)} color='error'>
                            <DeleteIcon />
                        </IconButton>
                    </Tooltip>,
                ],
            },
        ],
        [orders, vehiclesData],
    );

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ mb: 2 }}>
                <Button
                    variant='contained'
                    startIcon={<AddIcon />}
                    onClick={() => setOpenAdd(true)}
                >
                    Add Delivery
                </Button>
            </Box>

            <DataGrid
                rows={deliveries}
                columns={columns}
                getRowId={(row) => row.id || Math.random().toString()}
                initialState={{
                    pagination: {
                        paginationModel: {
                            pageSize: 10,
                        },
                    },
                }}
                pageSizeOptions={[5, 10, 25]}
                disableRowSelectionOnClick
                autoHeight
            />

            <DeliveryForm
                open={openAdd}
                onClose={handleAddClose}
                deliveryId={editingDeliveryId}
                initialOrderId={editingOrderId}
            />

            <DeleteDelivery
                open={deleteOpen}
                delivery={selectedDelivery}
                orderCode={getOrderForDelivery(selectedDelivery?.id)?.orderCode}
                onClose={() => {
                    setDeleteOpen(false);
                    setSelectedDelivery(null);
                }}
                onConfirm={handleConfirmDelete}
                isDeleting={deleteMutation.isPending}
            />
        </Box>
    );
}

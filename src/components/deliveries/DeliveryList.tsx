import { useState, useMemo, type FC } from 'react';
import {
    Box,
    Button,
    Chip,
    Typography,
    IconButton,
    Tooltip,
} from '@mui/material';
import {
    DataGrid,
    type GridColDef,
    type GridRenderCellParams,
} from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useQueryClient } from '@tanstack/react-query';
import { useGetApiVehicles } from '../../api/generated/vehicles/vehicles';
import {
    usePostApiDeliveries,
    usePutApiDeliveriesId,
    useDeleteApiDeliveriesId,
    getGetApiDeliveriesQueryKey,
} from '../../api/generated/deliveries/deliveries';
import { getGetApiOrdersQueryKey } from '../../api/generated/orders/orders';
import { getGetApiPoultryOrdersQueryKey } from '../../api/generated/poultry-orders/poultry-orders';
import type { Delivery, ShopOrderWithRelations, DeliveryHenDeliveriesItem, DeliveryInput } from '../../api/generated/models';
import DeliveryForm from './DeliveryForm';
import DeleteDelivery from './DeleteDelivery';

const statusColors = {
    'ordered': 'info',
    'out_for_delivery': 'warning',
    'delivered': 'success',
    'cancelled': 'error',
} as const;

interface DeliveryListProps {
    deliveries: Delivery[];
    orders: ShopOrderWithRelations[];
}

const DeliveryList: FC<DeliveryListProps> = ({ deliveries, orders }) => {
    const queryClient = useQueryClient();
    const { data: vehiclesData } = useGetApiVehicles();

    const [formOpen, setFormOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);
    const [isEditing, setIsEditing] = useState(false);

    const createMutation = usePostApiDeliveries({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiDeliveriesQueryKey() });
                queryClient.invalidateQueries({ queryKey: getGetApiOrdersQueryKey() });
                queryClient.invalidateQueries({ queryKey: getGetApiPoultryOrdersQueryKey() });
                setFormOpen(false);
            },
            onError: (error) => {
                console.error('Failed to create delivery:', error);
            },
        },
    });

    const updateMutation = usePutApiDeliveriesId({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiDeliveriesQueryKey() });
                queryClient.invalidateQueries({ queryKey: getGetApiOrdersQueryKey() });
                queryClient.invalidateQueries({ queryKey: getGetApiPoultryOrdersQueryKey() });
                setFormOpen(false);
                setSelectedDelivery(null);
                setIsEditing(false);
            },
            onError: (error) => {
                console.error('Failed to update delivery:', error);
            },
        },
    });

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

    const handleAddClick = () => {
        setSelectedDelivery(null);
        setIsEditing(false);
        setFormOpen(true);
    };

    const handleEditClick = (delivery: Delivery) => {
        setSelectedDelivery(delivery);
        setIsEditing(true);
        setFormOpen(true);
    };

    const handleDeleteClick = (delivery: Delivery) => {
        setSelectedDelivery(delivery);
        setDeleteOpen(true);
    };

    const handleFormSubmit = (deliveryData: DeliveryInput) => {
        if (isEditing && selectedDelivery?.id) {
            updateMutation.mutate({
                id: selectedDelivery.id,
                data: deliveryData,
            });
        } else {
            createMutation.mutate({
                data: deliveryData,
            });
        }
    };

    const handleConfirmDelete = () => {
        if (selectedDelivery?.id) {
            deleteMutation.mutate({ id: selectedDelivery.id });
        }
    };

    const getVehicleReg = (vehicleId: number | null | undefined) => {
        if (!vehicleId) return '-';
        const vehicle = vehiclesData?.data?.find(v => v.id === vehicleId);
        return vehicle?.registrationNumber || String(vehicleId);
    };

    const getOrderForDelivery = (deliveryId: string | undefined) => {
        if (!deliveryId) return undefined;
        return orders.find(o => o.delivery?.id === deliveryId);
    };

    const columns = useMemo<GridColDef[]>(
        () => [
            {
                field: 'id',
                headerName: 'ID',
                width: 100,
                valueFormatter: (value: string | undefined) => value ? value.substring(0, 8) : '-',
            },
            {
                field: 'orderCode',
                headerName: 'Order Code',
                width: 130,
                renderCell: (params: GridRenderCellParams<Delivery>) => {
                    const order = getOrderForDelivery(params.row.id);
                    return order?.orderCode || '-';
                },
            },
            {
                field: 'shopName',
                headerName: 'Shop Name',
                flex: 1,
                minWidth: 180,
                renderCell: (params: GridRenderCellParams<Delivery>) => {
                    const order = getOrderForDelivery(params.row.id);
                    return order?.shopName || '-';
                },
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
                    if (reg === '-') return '-';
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
                width: 150,
                renderCell: (params: GridRenderCellParams<Delivery, string>) => {
                    if (!params.value) return null;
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
                width: 140,
                renderCell: (params: GridRenderCellParams) => (
                    <Typography variant='body2' sx={{ textTransform: 'capitalize' }}>
                        {params.value || '-'}
                    </Typography>
                ),
            },
            {
                field: 'deliveryDate',
                headerName: 'Delivery Date',
                width: 180,
                renderCell: (params: GridRenderCellParams) => {
                    if (!params.value) return '-';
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
                headerName: 'Actions',
                width: 120,
                sortable: false,
                filterable: false,
                renderCell: (params: GridRenderCellParams<Delivery>) => (
                    <Box>
                        <Tooltip title='Edit'>
                            <IconButton
                                size='small'
                                onClick={() => handleEditClick(params.row)}
                                color='primary'
                            >
                                <EditIcon />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title='Delete'>
                            <IconButton
                                size='small'
                                onClick={() => handleDeleteClick(params.row)}
                                color='error'
                            >
                                <DeleteIcon />
                            </IconButton>
                        </Tooltip>
                    </Box>
                ),
            },
        ],
        [orders, vehiclesData],
    );

    return (
        <Box sx={{ width: '100%' }}>
            {/* Workflow Guidance */}
            <Box sx={{ mb: 3, p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant='h5' gutterBottom>
                    Deliveries
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                    <strong>Step 4:</strong> Complete deliveries and record payments. Select shop orders that were assigned
                    to routes, record delivered quantities, collect payment, and mark as delivered.
                </Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
                <Button
                    variant='contained'
                    startIcon={<AddIcon />}
                    onClick={handleAddClick}
                    disabled={createMutation.isPending}
                >
                    Add Delivery
                </Button>
            </Box>

            <DataGrid
                rows={deliveries}
                columns={columns}
                getRowId={(row: Delivery) => row.id || Math.random().toString()}
                initialState={{
                    pagination: {
                        paginationModel: { pageSize: 10 },
                    },
                }}
                pageSizeOptions={[5, 10, 25]}
                disableRowSelectionOnClick
            />

            <DeliveryForm
                open={formOpen}
                delivery={isEditing ? selectedDelivery : null}
                orders={orders}
                onClose={() => {
                    setFormOpen(false);
                    setSelectedDelivery(null);
                    setIsEditing(false);
                }}
                onSubmit={handleFormSubmit}
                isSubmitting={createMutation.isPending || updateMutation.isPending}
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
};

export default DeliveryList;

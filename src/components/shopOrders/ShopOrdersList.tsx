import { useState, useMemo } from 'react';
import {
    Box,
    Button,
    IconButton,
    Typography,
    Chip,
    Select,
    MenuItem,
    CircularProgress,
    Alert,
} from '@mui/material';
import {
    DataGrid,
    type GridColDef,
    type GridRenderCellParams,
} from '@mui/x-data-grid';
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import { useQueryClient } from '@tanstack/react-query';
import {
    useGetApiOrders,
    usePostApiOrders,
    usePutApiOrdersId,
    useDeleteApiOrdersId,
    usePostApiOrdersIdConfirmDelivery,
    getGetApiOrdersQueryKey,
} from '../../api/generated/orders/orders';
import { useGetApiVehicles } from '../../api/generated/vehicles/vehicles';
import type { ShopOrderWithRelations, ShopOrderInput } from '../../api/generated/models';
import ShopOrdersForm from './ShopOrdersForm';
import DeleteShopOrders from './DeleteShopOrders';
import { CheckCircle as ConfirmIcon } from '@mui/icons-material';
import { Tooltip } from '@mui/material';

const statusColors: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
    'Ordered': 'info',
    'Out For Delivery': 'warning',
    'Delivered': 'success',
    'Cancelled': 'error',
};

export default function ShopOrdersList() {
    const queryClient = useQueryClient();
    const { data: ordersData, isLoading, isError, error } = useGetApiOrders();
    const { data: vehiclesData } = useGetApiVehicles();

    const invalidateOrders = () => {
        queryClient.invalidateQueries({ queryKey: getGetApiOrdersQueryKey() });
    };

    const { mutate: addOrder } = usePostApiOrders({
        mutation: {
            onSuccess: invalidateOrders,
        },
    });
    const { mutate: updateOrder } = usePutApiOrdersId({
        mutation: {
            onSuccess: invalidateOrders,
        },
    });
    const { mutate: deleteOrder } = useDeleteApiOrdersId({
        mutation: {
            onSuccess: invalidateOrders,
        },
    });
    const { mutate: confirmDelivery } = usePostApiOrdersIdConfirmDelivery({
        mutation: {
            onSuccess: invalidateOrders,
        },
    });

    const [formOpen, setFormOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<ShopOrderWithRelations | null>(null);
    const [isEditing, setIsEditing] = useState(false);

    const handleVehicleChange = (orderId: string, vehicleId: number | string) => {
        updateOrder({
            id: orderId,
            data: {
                assignedVehicleId: vehicleId === '' ? undefined : Number(vehicleId),
            },
        });
    };

    const handleConfirmDelivery = (order: ShopOrderWithRelations) => {
        if (!order.orderID) return;
        const qty = prompt('Enter delivered quantity:', String(order.henQuantity));
        const weight = prompt('Enter delivered weight (kg):', String(order.plannedWeight || 0));

        if (qty && weight) {
            confirmDelivery({
                id: order.orderID,
                data: {
                    deliveredQuantity: parseInt(qty),
                    deliveredWeight: parseFloat(weight),
                    handledByUserId: '00000000-0000-0000-0000-000000000000' // Placeholder UUID
                }
            });
        }
    };

    const handleAddClick = () => {
        setSelectedOrder(null);
        setIsEditing(false);
        setFormOpen(true);
    };

    const handleEditClick = (order: ShopOrderWithRelations) => {
        setSelectedOrder(order);
        setIsEditing(true);
        setFormOpen(true);
    };

    const handleDeleteClick = (order: ShopOrderWithRelations) => {
        setSelectedOrder(order);
        setDeleteOpen(true);
    };

    const handleFormSubmit = (orderData: ShopOrderInput) => {
        if (isEditing && selectedOrder?.orderID) {
            updateOrder({
                id: selectedOrder.orderID,
                data: {
                    status: orderData.status,
                    scheduledDeliveryDate: orderData.scheduledDeliveryDate,
                    assignedVehicleId: orderData.assignedVehicleId,
                },
            });
        } else {
            addOrder({ data: orderData });
        }
        setFormOpen(false);
        setSelectedOrder(null);
        setIsEditing(false);
    };

    const handleConfirmDelete = () => {
        if (selectedOrder?.orderID) {
            deleteOrder({ id: selectedOrder.orderID });
            setDeleteOpen(false);
            setSelectedOrder(null);
        }
    };

    const columns = useMemo<GridColDef[]>(
        () => [
            { field: 'orderCode', headerName: 'Order Code', width: 220 },
            { field: 'shopName', headerName: 'Shop Name', width: 180 },
            { field: 'shopCode', headerName: 'Shop Code', width: 130 },
            {
                field: 'assignedVehicleId',
                headerName: 'Vehicle',
                width: 180,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations>) => {
                    const orderID = params.row.orderID;
                    if (!orderID) { return null; }

                    const currentVehicleId = params.value || '';
                    return (
                        <Select
                            value={currentVehicleId || ''}
                            onChange={(e) => handleVehicleChange(orderID, e.target.value)}
                            size='small'
                            sx={{ width: '100%' }}
                            displayEmpty
                        >
                            <MenuItem value=''>
                                <em>No Vehicle</em>
                            </MenuItem>
                            {vehiclesData?.data?.map((vehicle) => (
                                <MenuItem key={vehicle.id} value={vehicle.id}>
                                    {vehicle.registrationNumber}
                                </MenuItem>
                            ))}
                        </Select>
                    );
                },
            },
            {
                field: 'status',
                headerName: 'Status',
                width: 150,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations, string>) => {
                    if (!params.value) { return null; }
                    const color = statusColors[params.value] || 'default';
                    const label = params.value;
                    return (
                        <Chip
                            label={label}
                            color={color as 'success' | 'error' | 'warning' | 'info' | 'default'}
                            size='small'
                        />
                    );
                },
            },
            {
                field: 'orderDate',
                headerName: 'Order Date',
                width: 180,
                renderCell: (params: GridRenderCellParams) => {
                    if (!params.value) { return '-'; }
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
                field: 'henQuantity',
                headerName: 'Ordered Qty',
                width: 120,
                type: 'number',
                valueFormatter: (value) => value || '-',
            },
            {
                field: 'deliveredQuantity',
                headerName: 'Delivered Qty',
                width: 140,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations>) => {
                    const ordered = (params.row as any).henQuantity || 0;
                    const delivered = params.value || 0;
                    if (!delivered) { return '-'; }

                    const color = delivered >= ordered ? 'success' : 'warning';
                    return (
                        <Chip
                            label={`${delivered} / ${ordered}`}
                            color={color}
                            size='small'
                        />
                    );
                },
            },
            {
                field: 'deliveredWeight',
                headerName: 'Delivered Weight',
                width: 150,
                valueFormatter: (value) => value ? `${value} kg` : '-',
            },
            {
                field: 'orderDetails',
                headerName: 'Order Details',
                width: 250,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations>) => {
                    const details = params.row.orderDetails;
                    if (!details || !details.length) {
                        return '-';
                    }

                    return (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, py: 0.5 }}>
                            {details.map((detail, index) => (
                                <Typography key={index} variant='body2' sx={{ whiteSpace: 'nowrap' }}>
                                    {`${detail.henType}: ${detail.birdCount ? `${detail.birdCount} birds` : `${detail.weightKg} kg`}`}
                                </Typography>
                            ))}
                        </Box>
                    );
                },
            },
            {
                field: 'actions',
                headerName: 'Actions',
                width: 160,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations>) => (
                    <Box>
                        {params.row.status === 'Out For Delivery' && (
                            <Tooltip title='Confirm Delivery'>
                                <IconButton
                                    onClick={() => handleConfirmDelivery(params.row)}
                                    color='success'
                                    size='small'
                                >
                                    <ConfirmIcon />
                                </IconButton>
                            </Tooltip>
                        )}
                        <IconButton
                            onClick={() => handleEditClick(params.row)}
                            color='primary'
                            size='small'
                        >
                            <EditIcon />
                        </IconButton>
                        <IconButton
                            onClick={() => handleDeleteClick(params.row)}
                            color='error'
                            size='small'
                        >
                            <DeleteIcon />
                        </IconButton>
                    </Box>
                ),
            },
        ],
        [vehiclesData],
    );

    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (isError) {
        return (
            <Box sx={{ p: 3 }}>
                <Alert severity='error'>
                    Error loading orders: {(error as Error).message}
                </Alert>
            </Box>
        );
    }

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ mb: 2 }}>
                <Button
                    variant='contained'
                    startIcon={<AddIcon />}
                    onClick={handleAddClick}
                >
                    Add Order
                </Button>
            </Box>
            <DataGrid
                rows={ordersData?.data ?? []}
                columns={columns}
                getRowId={(row) => row.orderID || ''}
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

            <ShopOrdersForm
                open={formOpen}
                onClose={() => {
                    setFormOpen(false);
                    setSelectedOrder(null);
                    setIsEditing(false);
                }}
                onSubmit={handleFormSubmit}
                initialData={isEditing ? selectedOrder || undefined : undefined}
            />

            <DeleteShopOrders
                open={deleteOpen}
                onClose={() => {
                    setDeleteOpen(false);
                    setSelectedOrder(null);
                }}
                onConfirm={handleConfirmDelete}
                orderID={selectedOrder?.orderID || ''}
            />
        </Box>
    );
}
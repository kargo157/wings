import { useState, useMemo } from 'react';
import {
    Box,
    Button,
    IconButton,
    Typography,
    Chip,
    Select,
    MenuItem,
} from '@mui/material';
import {
    DataGrid,
    type GridColDef,
    type GridRenderCellParams,
} from '@mui/x-data-grid';
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import type { Order } from '../../types/order';
import { vehicleMockData } from '../../mock/VehicleMock';
import ShopOrdersForm from './ShopOrdersForm';
import DeleteShopOrders from './DeleteShopOrders';

interface ShopOrdersListProps {
    orders: Order[];
    onAddOrder: (order: Order) => void;
    onEditOrder: (order: Order) => void;
    onDeleteOrder: (order: Order) => void;
}

const statusColors = {
    'In Progress': 'info',
    'In Transit': 'warning',
    'Delivered': 'success',
    'Cancelled': 'error',
} as const;

export default function ShopOrdersList({ orders, onAddOrder, onEditOrder, onDeleteOrder }: ShopOrdersListProps) {
    const [formOpen, setFormOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [vehicleAssignments, setVehicleAssignments] = useState<Record<string, string>>(
        orders.reduce((acc, order) => {
            if (order.assignedVehicleId) {
                acc[order.orderID] = order.assignedVehicleId;
            }
            return acc;
        }, {} as Record<string, string>),
    );

    const handleVehicleChange = (orderID: string, vehicleId: string) => {
        setVehicleAssignments((prev) => ({
            ...prev,
            [orderID]: vehicleId,
        }));

        const order = orders.find((o) => o.orderID === orderID);
        if (order) {
            const updatedOrder = { ...order, assignedVehicleId: vehicleId || undefined };
            onEditOrder(updatedOrder);
        }
    };

    const handleAddClick = () => {
        setSelectedOrder(null);
        setIsEditing(false);
        setFormOpen(true);
    };

    const handleEditClick = (order: Order) => {
        setSelectedOrder(order);
        setIsEditing(true);
        setFormOpen(true);
    };

    const handleDeleteClick = (order: Order) => {
        setSelectedOrder(order);
        setDeleteOpen(true);
    };

    const handleFormSubmit = (orderData: Order) => {
        if (isEditing) {
            onEditOrder(orderData);
        } else {
            onAddOrder(orderData);
        }
        setFormOpen(false);
        setSelectedOrder(null);
        setIsEditing(false);
    };

    const handleConfirmDelete = () => {
        if (selectedOrder) {
            onDeleteOrder(selectedOrder);
            setDeleteOpen(false);
            setSelectedOrder(null);
        }
    };

    const columns = useMemo<GridColDef[]>(
        () => [
            { field: 'orderID', headerName: 'Order ID', width: 220 },
            { field: 'shopName', headerName: 'Shop Name', width: 180 },
            { field: 'shopCode', headerName: 'Shop Code', width: 130 },
            {
                field: 'assignedVehicleId',
                headerName: 'Vehicle',
                width: 180,
                renderCell: (params: GridRenderCellParams<Order>) => {
                    const orderID = params.row.orderID;
                    const currentVehicleId = vehicleAssignments[orderID] || '';
                    return (
                        <Select
                            value={currentVehicleId}
                            onChange={(e) => handleVehicleChange(orderID, e.target.value)}
                            size='small'
                            sx={{ width: '100%' }}
                        >
                            <MenuItem value=''>
                                <em>No Vehicle</em>
                            </MenuItem>
                            {vehicleMockData.map((vehicle) => (
                                <MenuItem key={vehicle.vehicleId} value={vehicle.vehicleId}>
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
                width: 130,
                renderCell: (params: GridRenderCellParams<Order, string>) => {
                    if (!params.value) { return null; }
                    const statusValue = params.value as keyof typeof statusColors;
                    const color = statusColors[statusValue] || 'default';
                    const label = params.value.charAt(0).toUpperCase() + params.value.slice(1);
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
            // {
            //     field: 'scheduledDeliveryDate',
            //     headerName: 'Delivery Date',
            //     width: 180,
            //     renderCell: (params: GridRenderCellParams) => {
            //         if (!params.value) { return '-'; }
            //         const date = new Date(params.value as string);
            //         return date.toLocaleString('en-US', {
            //             year: 'numeric',
            //             month: 'short',
            //             day: 'numeric',
            //             hour: '2-digit',
            //             minute: '2-digit',
            //         });
            //     },
            // },
            {
                field: 'orderDetails',
                headerName: 'Order Details',
                width: 250,
                renderCell: (params: GridRenderCellParams<Order>) => {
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
                width: 120,
                renderCell: (params: GridRenderCellParams) => (
                    <Box>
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
        [vehicleAssignments],
    );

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
                rows={orders}
                columns={columns}
                getRowId={(row) => row.orderID}
                initialState={{
                    pagination: {
                        paginationModel: {
                            pageSize: 10,
                        },
                    },
                }}
                pageSizeOptions={[5, 10, 25]}
                disableRowSelectionOnClick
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
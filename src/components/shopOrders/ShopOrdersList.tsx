import * as React from 'react';
import {
    Box,
    Button,
    IconButton,
    Typography,
    Chip,
} from '@mui/material';
import {
    DataGrid,
    type GridColDef,
    type GridRenderCellParams,
} from '@mui/x-data-grid';
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import { mockShopOrders } from '../../mock/ShopOrdersMock';
import type { Order } from '../../types/order';
import ShopOrdersForm from './ShopOrdersForm';
import DeleteShopOrders from './DeleteShopOrders';

const statusColors = {
    'Processing': 'info',
    'in-transit': 'warning',
    'delivered': 'success',
    'cancelled': 'error',
} as const;

export default function ShopOrdersList() {
    const [orders, setOrders] = React.useState<Order[]>(mockShopOrders);
    const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
    const [editOrder, setEditOrder] = React.useState<Order | null>(null);
    const [deleteOrderId, setDeleteOrderId] = React.useState<string | null>(null);

    const handleAddOrder = (newOrder: Order) => {
        setOrders((prev) => [...prev, newOrder]);
    };

    const handleEditOrder = (updatedOrder: Order) => {
        setOrders((prev) =>
            prev.map((order) =>
                order.orderID === updatedOrder.orderID ? updatedOrder : order,
            ),
        );
        setEditOrder(null);
    };

    const handleDeleteOrder = () => {
        if (deleteOrderId) {
            setOrders((prev) =>
                prev.filter((order) => order.orderID !== deleteOrderId),
            );
            setDeleteOrderId(null);
        }
    };

    const columns = React.useMemo<GridColDef[]>(
        () => [
            { field: 'orderID', headerName: 'Order ID', width: 220 },
            { field: 'shopName', headerName: 'Shop Name', width: 180 },
            { field: 'shopCode', headerName: 'Shop Code', width: 130 },
            {
                field: 'status',
                headerName: 'Status',
                width: 130,
                renderCell: (params: GridRenderCellParams<Order, string>) => {
                    if (!params.value) { return null; }
                    return (
                        <Chip
                            label={params.value.charAt(0).toUpperCase() + params.value.slice(1)}
                            color={statusColors[params.value as keyof typeof statusColors] as 'success' | 'error' | 'warning' | 'info'}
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
                field: 'scheduledDeliveryDate',
                headerName: 'Delivery Date',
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
                            onClick={() => setEditOrder(params.row)}
                            color='primary'
                            size='small'
                        >
                            <EditIcon />
                        </IconButton>
                        <IconButton
                            onClick={() => setDeleteOrderId(params.row.orderID)}
                            color='error'
                            size='small'
                        >
                            <DeleteIcon />
                        </IconButton>
                    </Box>
                ),
            },
        ],
        [],
    );

    return (
        <Box sx={{ height: 600, width: '100%', p: 2 }}>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 2,
                }}
            >
                <Typography variant='h5'>Shop Orders</Typography>
                <Button
                    variant='contained'
                    startIcon={<AddIcon />}
                    onClick={() => setIsAddModalOpen(true)}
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

            {isAddModalOpen && (
                <ShopOrdersForm
                    open={isAddModalOpen}
                    onClose={() => setIsAddModalOpen(false)}
                    onSubmit={handleAddOrder}
                />
            )}

            {editOrder && (
                <ShopOrdersForm
                    open={true}
                    onClose={() => setEditOrder(null)}
                    onSubmit={handleEditOrder}
                    initialData={editOrder}
                />
            )}

            {deleteOrderId && (
                <DeleteShopOrders
                    open={true}
                    onClose={() => setDeleteOrderId(null)}
                    onConfirm={handleDeleteOrder}
                    orderID={deleteOrderId}
                />
            )}
        </Box>
    );
}
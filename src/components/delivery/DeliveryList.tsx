import { useState, useMemo } from 'react';
import {
    Box,
    Button,
    Chip,
    Typography,
    CircularProgress,
    Alert,
    IconButton,
    Tooltip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import {
    DataGrid,
    type GridColDef,
    type GridRenderCellParams,
} from '@mui/x-data-grid';
import { useGetApiOrders } from '../../api/generated/orders/orders';
import { useGetApiVehicles } from '../../api/generated/vehicles/vehicles';
import type { ShopOrderWithRelations, DeliveryDataHenDeliveriesItem } from '../../api/generated/models';
import DeliveryForm from './DeliveryForm';

const statusColors = {
    'pending': 'info',
    'confirmed': 'info',
    'preparing': 'warning',
    'delivery_scheduled': 'warning',
    'out_for_delivery': 'info',
    'delivered': 'success',
    'cancelled': 'error',
    // New status from YAML if any
    'Completed': 'success'
} as const;

export default function DeliveryList() {
    const { data: ordersData, isLoading, isError, error } = useGetApiOrders();
    const { data: vehiclesData } = useGetApiVehicles();
    const [openAdd, setOpenAdd] = useState(false);
    const [editingDeliveryId, setEditingDeliveryId] = useState<string | null>(null);
    const [editingOrderId, setEditingOrderId] = useState<string | undefined>(undefined);

    // Filter orders that have delivery data
    const deliveryRows = useMemo(() => {
        if (!ordersData?.data) return [];
        return ordersData.data.filter(order => order.deliveryData);
    }, [ordersData]);

    const handleAddClose = () => {
        setOpenAdd(false);
        setEditingDeliveryId(null);
        setEditingOrderId(undefined);
    };

    const handleEdit = (order: ShopOrderWithRelations) => {
        if (order.deliveryData?.id) {
            setEditingDeliveryId(order.deliveryData.id);
            setEditingOrderId(order.orderID);
            setOpenAdd(true);
        }
    };

    const getVehicleReg = (vehicleId: string | null | undefined) => {
        if (!vehicleId) return '-';
        const v = vehiclesData?.data?.find(veh => veh.vehicleId === vehicleId);
        return v ? v.registrationNumber : vehicleId;
    };

    const columns = useMemo<GridColDef[]>(
        () => [
            { field: 'orderCode', headerName: 'Order Code', width: 100 },
            { field: 'shopName', headerName: 'Shop Name', width: 180 },
            {
                field: 'henDeliveries',
                headerName: 'Hen Deliveries',
                flex: 1,
                minWidth: 150,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations>) => {
                    // Check nested deliveryData.henDeliveries
                    const deliveries = params.row.deliveryData?.henDeliveries;
                    if (!deliveries || deliveries.length === 0) {
                        return '-';
                    }

                    return (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, py: 0.5 }}>
                            {deliveries.map((delivery: DeliveryDataHenDeliveriesItem, index: number) => (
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
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations>) => {
                    const reg = getVehicleReg(params.value);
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
                width: 120,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations, string>) => {
                    if (!params.value) { return null; }
                    // Fallback for new status values
                    const statusValue = (params.value as string).toLowerCase().replace(' ', '_') as keyof typeof statusColors;
                    const color = statusColors[statusValue] || 'default';
                    // const label = params.value.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase());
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
                valueGetter: (_value, row: ShopOrderWithRelations) => {
                    return row.deliveryData?.amountReceived || 0;
                },
                renderCell: (params: GridRenderCellParams) => {
                    return `₹${(params.value as number).toLocaleString('en-IN')}`;
                },
            },
            {
                field: 'paymentMethod',
                headerName: 'Payment Method',
                width: 120,
                valueGetter: (_value, row: ShopOrderWithRelations) => {
                    return row.deliveryData?.paymentMethod || '-';
                },
                renderCell: (params: GridRenderCellParams) => {
                    return <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>{params.value}</Typography>;
                }
            },
            {
                field: 'deliveryDate',
                headerName: 'Delivery Date',
                width: 180,
                valueGetter: (_value, row: ShopOrderWithRelations) => {
                    return row.deliveryData?.deliveryDate || null;
                },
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
                getActions: (params: GridRenderCellParams<ShopOrderWithRelations>) => {
                    return [
                        <Tooltip title="Edit Delivery" key="edit">
                            <IconButton onClick={() => handleEdit(params.row)}>
                                <EditIcon />
                            </IconButton>
                        </Tooltip>
                    ];
                }
            }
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
                    Error loading deliveries: {(error as Error).message}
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
                    onClick={() => setOpenAdd(true)}
                >
                    Add Delivery
                </Button>
            </Box>

            <DataGrid
                rows={deliveryRows}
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

            <DeliveryForm
                open={openAdd}
                onClose={handleAddClose}
                deliveryId={editingDeliveryId}
                initialOrderId={editingOrderId}
            />
        </Box>
    );
}

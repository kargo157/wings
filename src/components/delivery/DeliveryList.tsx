import { useState, useMemo } from 'react';
import {
    Box,
    Button,
    Chip,
    Typography,
    CircularProgress,
    Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import {
    DataGrid,
    type GridColDef,
    type GridRenderCellParams,
} from '@mui/x-data-grid';
import { useGetApiOrders } from '../../api/generated/orders/orders';
import { useGetApiVehicles } from '../../api/generated/vehicles/vehicles';
import type { ShopOrderWithRelations, HenDelivery } from '../../api/generated/models';
import DeliveryForm from './DeliveryForm';

const statusColors = {
    'pending': 'info',
    'confirmed': 'info',
    'preparing': 'warning',
    'delivery_scheduled': 'warning',
    'out_for_delivery': 'info',
    'delivered': 'success',
    'cancelled': 'error',
} as const;

export default function DeliveryList() {
    const { data: ordersData, isLoading, isError, error } = useGetApiOrders();
    const { data: vehiclesData } = useGetApiVehicles();
    const [openAdd, setOpenAdd] = useState(false);

    // Filter orders that have deliveries
    const deliveryRows = useMemo(() => {
        if (!ordersData?.data) return [];
        return ordersData.data.filter(order => order.deliveries && order.deliveries.length > 0);
    }, [ordersData]);

    const handleAddClose = () => {
        setOpenAdd(false);
    };

    const getVehicleReg = (vehicleId: string | null | undefined) => {
        if (!vehicleId) return '-';
        const v = vehiclesData?.data?.find(veh => veh.vehicleId === vehicleId);
        return v ? v.registrationNumber : vehicleId;
    };

    const columns = useMemo<GridColDef[]>(
        () => [
            { field: 'orderId', headerName: 'Order ID', width: 220 },
            { field: 'shopName', headerName: 'Shop Name', width: 180 },
            {
                field: 'deliveries',
                headerName: 'Hen Deliveries',
                flex: 1,
                minWidth: 300,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations>) => {
                    const deliveries = params.row.deliveries;
                    if (!deliveries || deliveries.length === 0) {
                        return '-';
                    }

                    return (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, py: 0.5 }}>
                            {deliveries.map((delivery: HenDelivery, index: number) => (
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
                width: 150,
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
                width: 150,
                renderCell: (params: GridRenderCellParams<ShopOrderWithRelations, string>) => {
                    if (!params.value) { return null; }
                    const statusValue = params.value as keyof typeof statusColors;
                    const color = statusColors[statusValue] || 'default';
                    const label = params.value.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase());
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
                field: 'amountReceived',
                headerName: 'Amount Received',
                width: 150,
                valueGetter: (params: ShopOrderWithRelations) => {
                    if (!params.deliveries) return 0;
                    return params.deliveries.reduce((sum, d) => sum + (d.amountReceived || 0), 0);
                },
                renderCell: (params: GridRenderCellParams) => {
                    return `₹${(params.value as number).toLocaleString('en-IN')}`;
                },
            },
            {
                field: 'paymentMethod',
                headerName: 'Payment Method',
                width: 150,
                valueGetter: (params: ShopOrderWithRelations) => {
                    if (!params.deliveries || params.deliveries.length === 0) return '-';
                    // Show unique payment methods
                    const methods = Array.from(new Set(params.deliveries.map(d => d.paymentMethod))).filter(Boolean);
                    return methods.join(', ');
                }
            },
            {
                field: 'deliveryDate',
                headerName: 'Delivery Date',
                width: 180,
                valueGetter: (params: ShopOrderWithRelations) => {
                    if (!params.deliveries || params.deliveries.length === 0) return null;
                    return params.deliveries[0].deliveryDate;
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
                getRowId={(row) => row.orderId || ''}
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
            />
        </Box>
    );
}

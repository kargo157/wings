import { useMemo } from 'react';
import {
    Box,
    Chip,
} from '@mui/material';
import {
    DataGrid,
    type GridColDef,
    type GridRenderCellParams,
} from '@mui/x-data-grid';
import type { Delivery } from '../../types/delivery';
import { vehicleMockData } from '../../mock/VehicleMock';

interface DeliveryListProps {
    deliveries: Delivery[];
}

const statusColors = {
    'Completed': 'success',
    'Pending': 'warning',
    'Cancelled': 'error',
} as const;

export default function DeliveryList({
    deliveries,
}: DeliveryListProps) {

    const columns = useMemo<GridColDef[]>(
        () => [
            { field: 'orderID', headerName: 'Order ID', width: 120 },
            { field: 'shopName', headerName: 'Shop Name', width: 180 },
            {
                field: 'vehicleRegistration',
                headerName: 'Vehicle',
                width: 150,
                renderCell: (params: GridRenderCellParams<Delivery>) => {
                    if (!params.row.vehicleId) {
                        return '-';
                    }
                    const vehicle = vehicleMockData.find((v) => v.vehicleId === params.row.vehicleId);
                    return (
                        <Chip
                            label={vehicle?.registrationNumber || params.row.vehicleId}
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
                    if (!params.value) {
                        return null;
                    }
                    const color = statusColors[params.value as keyof typeof statusColors] || 'default';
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
                width: 150,
                renderCell: (params: GridRenderCellParams) => {
                    if (!params.value) {
                        return '-';
                    }
                    return `₹${(params.value as number).toLocaleString('en-IN')}`;
                },
            },
            { field: 'paymentMethod', headerName: 'Payment Method', width: 150 },
            {
                field: 'deliveryDate',
                headerName: 'Delivery Date',
                width: 180,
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
        [],
    );

    return (
        <Box sx={{ width: '100%' }}>
            <DataGrid
                rows={deliveries}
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
        </Box>
    );
}

import { useState, useMemo } from 'react';
import {
    Box,
    Button,
    Chip,
    IconButton,
    Tooltip,
    Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import {
    DataGrid,
    type GridColDef,
    type GridRenderCellParams,
} from '@mui/x-data-grid';
import type { Delivery } from '../../types/delivery';
import { vehicleMockData } from '../../mock/VehicleMock';
import { henTypesMock } from '../../mock/HenTypesMock';
import DeliveryForm from './DeliveryForm';
import DeleteDelivery from './DeleteDelivery';

interface DeliveryListProps {
    deliveries: Delivery[];
}

const statusColors = {
    'In Progress': 'info',
    'Delivered': 'success',
    'Cancelled': 'error',
} as const;

export default function DeliveryList({
    deliveries: initialDeliveries,
}: DeliveryListProps) {
    const [deliveries, setDeliveries] = useState<Delivery[]>(initialDeliveries);
    const [openAdd, setOpenAdd] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);

    const handleAdd = (newDelivery: Delivery) => {
        setDeliveries([...deliveries, newDelivery]);
        setOpenAdd(false);
    };

    const handleEdit = (updatedDelivery: Delivery) => {
        setDeliveries(deliveries.map(delivery =>
            delivery.orderID === updatedDelivery.orderID ? updatedDelivery : delivery,
        ));
        setOpenEdit(false);
        setSelectedDelivery(null);
    };

    const handleDelete = (orderID: string) => {
        setDeliveries(deliveries.filter(delivery => delivery.orderID !== orderID));
        setOpenDelete(false);
        setSelectedDelivery(null);
    };

    const columns = useMemo<GridColDef[]>(
        () => [
            { field: 'orderID', headerName: 'Order ID', width: 120 },
            { field: 'shopName', headerName: 'Shop Name', width: 180 },
            {
                field: 'henDeliveries',
                headerName: 'Hen Deliveries',
                flex: 1,
                minWidth: 300,
                renderCell: (params: GridRenderCellParams<Delivery>) => {
                    const henDeliveries = params.row.henDeliveries;
                    if (!henDeliveries || henDeliveries.length === 0) {
                        return '-';
                    }

                    return (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, py: 0.5 }}>
                            {henDeliveries.map((delivery, index) => {
                                const henType = henTypesMock.find(
                                    (ht) => ht.code === delivery.henType,
                                );
                                return (
                                    <Typography key={index} variant='body2' sx={{ whiteSpace: 'nowrap' }}>
                                        {`${henType?.name || delivery.henType}: ${delivery.quantity} qty, ${delivery.totalWeightKg}kg`}
                                    </Typography>
                                );
                            })}
                        </Box>
                    );
                },
            },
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
                        return '-';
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
            {
                field: 'actions',
                headerName: 'Actions',
                width: 160,
                sortable: false,
                filterable: false,
                renderCell: (params: GridRenderCellParams<Delivery>) => (
                    <Box>
                        <Tooltip title='Edit'>
                            <IconButton
                                size='small'
                                onClick={() => {
                                    setSelectedDelivery(params.row);
                                    setOpenEdit(true);
                                }}
                                color='primary'
                            >
                                <EditIcon />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title='Delete'>
                            <IconButton
                                size='small'
                                onClick={() => {
                                    setSelectedDelivery(params.row);
                                    setOpenDelete(true);
                                }}
                                color='error'
                            >
                                <DeleteIcon />
                            </IconButton>
                        </Tooltip>
                    </Box>
                ),
            },
        ],
        [],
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

            <DeliveryForm
                open={openAdd}
                onClose={() => setOpenAdd(false)}
                onSubmit={handleAdd}
            />

            {selectedDelivery && (
                <>
                    <DeliveryForm
                        open={openEdit}
                        onClose={() => {
                            setOpenEdit(false);
                            setSelectedDelivery(null);
                        }}
                        onSubmit={handleEdit}
                        initialData={selectedDelivery}
                    />
                    <DeleteDelivery
                        open={openDelete}
                        onClose={() => {
                            setOpenDelete(false);
                            setSelectedDelivery(null);
                        }}
                        onConfirm={() => handleDelete(selectedDelivery.orderID)}
                        deliveryID={selectedDelivery.orderID}
                    />
                </>
            )}
        </Box>
    );
}

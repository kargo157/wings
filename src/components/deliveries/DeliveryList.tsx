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
import {
    DataGrid,
    type GridColDef,
    type GridRenderCellParams,
    GridActionsCellItem,
} from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useQueryClient } from '@tanstack/react-query';
import {
    useGetApiDeliveries,
    useDeleteApiDeliveriesId,
    getGetApiDeliveriesQueryKey
} from '../../api/generated/deliveries/deliveries';
import { useGetApiVehicles } from '../../api/generated/vehicles/vehicles';
import { useGetApiUsers } from '../../api/generated/users/users';
import type { Delivery } from '../../api/generated/models';
import DeliveryForm from './DeliveryForm';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions
} from '@mui/material';
import { getGetApiOrdersQueryKey } from '../../api/generated/orders/orders';
import { formatDateTime } from '../../utils/dateFormat';
import { getDeliveryStatusColor } from '../../utils/statusColors';

export default function DeliveryList() {
    const queryClient = useQueryClient();
    const { data: deliveriesData, isLoading, isError, error } = useGetApiDeliveries();
    const { data: vehiclesData } = useGetApiVehicles();
    const { data: usersData } = useGetApiUsers();

    const [openForm, setOpenForm] = useState(false);
    const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [deliveryToDelete, setDeliveryToDelete] = useState<Delivery | null>(null);

    const { mutate: deleteDelivery, isPending: isDeleting } = useDeleteApiDeliveriesId({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiDeliveriesQueryKey() });
                queryClient.invalidateQueries({ queryKey: getGetApiOrdersQueryKey() });
                setDeleteConfirmOpen(false);
                setDeliveryToDelete(null);
            },
        },
    });

    const deliveryRows = useMemo(() => deliveriesData?.data || [], [deliveriesData]);

    const handleAddClick = () => {
        setSelectedDelivery(null);
        setOpenForm(true);
    };

    const handleEditClick = (delivery: Delivery) => {
        setSelectedDelivery(delivery);
        setOpenForm(true);
    };

    const handleDeleteClick = (delivery: Delivery) => {
        setDeliveryToDelete(delivery);
        setDeleteConfirmOpen(true);
    };

    const handleFormClose = () => {
        setOpenForm(false);
        setSelectedDelivery(null);
    };

    const confirmDelete = () => {
        if (deliveryToDelete?.id) {
            deleteDelivery({ id: deliveryToDelete.id });
        }
    };

    const getVehicleReg = (vehicleId: number | null | undefined) => {
        if (!vehicleId) { return '-'; }
        const vehicle = vehiclesData?.data?.find((v) => v.id === vehicleId);
        return vehicle ? vehicle.registrationNumber : String(vehicleId);
    };

    const getDriverName = (driverId: number | null | undefined) => {
        if (!driverId) { return '-'; }
        const driver = usersData?.data?.find((u) => u.id === driverId);
        return driver ? `${driver.firstName} ${driver.lastName}` : String(driverId);
    };

    const columns = useMemo<GridColDef[]>(
        () => [
            {
                field: 'id',
                headerName: 'Delivery ID',
                width: 120,
                renderCell: (params: GridRenderCellParams<Delivery>) => (
                    <Typography variant='body2' sx={{ fontFamily: 'monospace' }}>
                        {params.value?.slice(0, 8)}...
                    </Typography>
                ),
            },
            {
                field: 'status',
                headerName: 'Status',
                width: 150,
                renderCell: (params: GridRenderCellParams<Delivery>) => {
                    if (!params.value) { return null; }
                    return (
                        <Chip
                            label={params.value}
                            color={getDeliveryStatusColor(params.value as string)}
                            size='small'
                        />
                    );
                },
            },
            {
                field: 'vehicleId',
                headerName: 'Vehicle',
                width: 130,
                renderCell: (params: GridRenderCellParams<Delivery>) => {
                    const reg = getVehicleReg(params.value as number);
                    if (reg === '-') { return '-'; }
                    return (
                        <Chip
                            label={reg}
                            size='small'
                            variant='outlined'
                            color='primary'
                        />
                    );
                },
            },
            {
                field: 'driverId',
                headerName: 'Driver',
                width: 150,
                renderCell: (params: GridRenderCellParams<Delivery>) => {
                    const name = getDriverName(params.value as number);
                    return <Typography variant='body2'>{name}</Typography>;
                },
            },
            {
                field: 'deliveryDate',
                headerName: 'Delivery Date',
                width: 130,
                valueFormatter: (value) => {
                    if (!value) { return '-'; }
                    const date = new Date(value as string);
                    return date.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                    });
                },
            },
            {
                field: 'totalPlannedHens',
                headerName: 'Planned Hens',
                width: 120,
                type: 'number',
                valueFormatter: (value) => value || '-',
            },
            {
                field: 'totalDeliveredHens',
                headerName: 'Delivered Hens',
                width: 130,
                type: 'number',
                renderCell: (params: GridRenderCellParams<Delivery>) => {
                    const planned = params.row.totalPlannedHens || 0;
                    const delivered = params.value || 0;
                    if (!delivered) { return '-'; }

                    const color = delivered >= planned ? 'success' : 'warning';
                    return (
                        <Chip
                            label={`${delivered} / ${planned}`}
                            color={color}
                            size='small'
                        />
                    );
                },
            },
            {
                field: 'totalPlannedWeight',
                headerName: 'Planned Weight',
                width: 140,
                valueFormatter: (value) => value ? `${value} kg` : '-',
            },
            {
                field: 'totalActualWeight',
                headerName: 'Actual Weight',
                width: 140,
                renderCell: (params: GridRenderCellParams<Delivery>) => {
                    const planned = params.row.totalPlannedWeight || 0;
                    const actual = params.value || 0;
                    if (!actual) { return '-'; }

                    const variance = ((actual - planned) / planned) * 100;
                    const color = variance >= -5 ? 'success' : 'warning';

                    return (
                        <Tooltip title={`Variance: ${variance.toFixed(1)}%`}>
                            <Chip
                                label={`${actual} kg`}
                                color={color}
                                size='small'
                            />
                        </Tooltip>
                    );
                },
            },
            {
                field: 'amountReceived',
                headerName: 'Amount Received',
                width: 150,
                valueFormatter: (value) => value ? `₹${(value as number).toLocaleString('en-IN')}` : '-',
            },
            {
                field: 'paymentMethod',
                headerName: 'Payment Method',
                width: 130,
                renderCell: (params: GridRenderCellParams<Delivery>) => (
                    <Typography variant='body2' sx={{ textTransform: 'capitalize' }}>
                        {params.value || '-'}
                    </Typography>
                ),
            },
            {
                field: 'startedAt',
                headerName: 'Started At',
                width: 160,
                valueFormatter: (value) => formatDateTime(value as string),
            },
            {
                field: 'completedAt',
                headerName: 'Completed At',
                width: 160,
                valueFormatter: (value) => formatDateTime(value as string),
            },
            {
                field: 'actions',
                type: 'actions',
                headerName: 'Actions',
                width: 150,
                getActions: (params: GridRenderCellParams<Delivery>) => {
                    const actions = [
                        <GridActionsCellItem
                            key='view'
                            icon={<VisibilityIcon />}
                            label='View Details'
                            onClick={() => { }}
                            showInMenu={false}
                        />,
                    ];

                    if (params.row.status === 'Planned') {
                        actions.push(
                            <GridActionsCellItem
                                key='edit'
                                icon={<EditIcon />}
                                label='Edit'
                                onClick={() => handleEditClick(params.row)}
                                showInMenu={false}
                            />,
                            <GridActionsCellItem
                                key='delete'
                                icon={<DeleteIcon />}
                                label='Delete'
                                onClick={() => handleDeleteClick(params.row)}
                                color='error'
                                showInMenu={false}
                            />,
                        );
                    }

                    return actions;
                },
            },
        ],
        [vehiclesData, usersData],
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
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant='h5' component='h1'>
                    Deliveries
                </Typography>
                <Button
                    variant='contained'
                    startIcon={<AddIcon />}
                    onClick={handleAddClick}
                >
                    Add Delivery
                </Button>
            </Box>

            <DataGrid
                rows={deliveryRows}
                columns={columns}
                getRowId={(row) => row.id || ''}
                initialState={{
                    pagination: {
                        paginationModel: {
                            pageSize: 10,
                        },
                    },
                }}
                pageSizeOptions={[5, 10, 25, 50]}
                disableRowSelectionOnClick
                autoHeight
                sx={{
                    '& .MuiDataGrid-cell': {
                        py: 1,
                    },
                }}
            />

            <DeliveryForm
                open={openForm}
                onClose={handleFormClose}
                delivery={selectedDelivery}
            />

            <Dialog
                open={deleteConfirmOpen}
                onClose={() => !isDeleting && setDeleteConfirmOpen(false)}
            >
                <DialogTitle>Delete Delivery Route?</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this delivery route?
                        This will revert all associated shop orders back to 'Ordered' status.
                        This action cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteConfirmOpen(false)} disabled={isDeleting}>
                        Cancel
                    </Button>
                    <Button onClick={confirmDelete} color='error' variant='contained' disabled={isDeleting}>
                        {isDeleting ? 'Deleting...' : 'Delete'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

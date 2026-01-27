import { useState, useMemo, type FC } from 'react';
import {
    Box,
    Button,
    Chip,
    IconButton,
    Tooltip,
} from '@mui/material';
import {
    DataGrid,
    type GridRenderCellParams,
    type GridColDef,
} from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import {
    usePostApiPoultryOrders,
    usePutApiPoultryOrdersId,
    useDeleteApiPoultryOrdersId,
    usePostApiPoultryOrdersIdSchedulePickup,
    usePostApiPoultryOrdersIdStartCollection,
    usePostApiPoultryOrdersIdCompleteCollection,
    getGetApiPoultryOrdersQueryKey,
} from '../../api/generated/poultry-orders/poultry-orders';
import type { PoultryOrder, PoultryOrderInput } from '../../api/generated/models';
import { useQueryClient } from '@tanstack/react-query';
import PoultryOrderForm from './PoultryOrderForm';
import DeletePoultryOrder from './DeletePoultryOrder';
import { formatDateTime } from '../../utils/dateFormat';
import { getPoultryOrderStatusColor } from '../../utils/statusColors';
import ScheduleIcon from '@mui/icons-material/Schedule';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

interface PoultryOrderListProps {
    poultryOrders: PoultryOrder[];
}

const PoultryOrderList: FC<PoultryOrderListProps> = ({ poultryOrders }) => {
    const queryClient = useQueryClient();
    const [formOpen, setFormOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<PoultryOrder | null>(null);
    const [isEditing, setIsEditing] = useState(false);

    const invalidate = () => {
        queryClient.invalidateQueries({ queryKey: getGetApiPoultryOrdersQueryKey() });
    };

    const createMutation = usePostApiPoultryOrders({
        mutation: {
            onSuccess: () => {
                invalidate();
                setFormOpen(false);
            },
            onError: (error) => {
                console.error('Failed to create poultry order:', error);
            },
        },
    });

    const updateMutation = usePutApiPoultryOrdersId({
        mutation: {
            onSuccess: () => {
                invalidate();
                setFormOpen(false);
                setSelectedOrder(null);
                setIsEditing(false);
            },
            onError: (error) => {
                console.error('Failed to update poultry order:', error);
            },
        },
    });

    const deleteMutation = useDeleteApiPoultryOrdersId({
        mutation: {
            onSuccess: () => {
                invalidate();
                setDeleteOpen(false);
                setSelectedOrder(null);
            },
            onError: (error) => {
                console.error('Failed to delete poultry order:', error);
            },
        },
    });

    const schedulePickupMutation = usePostApiPoultryOrdersIdSchedulePickup({
        mutation: {
            onSuccess: invalidate,
        },
    });

    const startCollectionMutation = usePostApiPoultryOrdersIdStartCollection({
        mutation: {
            onSuccess: invalidate,
        },
    });

    const completeCollectionMutation = usePostApiPoultryOrdersIdCompleteCollection({
        mutation: {
            onSuccess: invalidate,
        },
    });

    const handleAddClick = () => {
        setSelectedOrder(null);
        setIsEditing(false);
        setFormOpen(true);
    };

    const handleEditClick = (order: PoultryOrder) => {
        setSelectedOrder(order);
        setIsEditing(true);
        setFormOpen(true);
    };

    const handleDeleteClick = (order: PoultryOrder) => {
        setSelectedOrder(order);
        setDeleteOpen(true);
    };

    const handleSchedulePickup = (order: PoultryOrder) => {
        if (order.id && order.vehicleId) {
            schedulePickupMutation.mutate({
                id: order.id,
                data: { vehicleId: order.vehicleId }
            });
        } else {
            alert('Please assign a vehicle before scheduling pickup.');
        }
    };

    const handleStartCollection = (order: PoultryOrder) => {
        if (order.id) {
            startCollectionMutation.mutate({ id: order.id });
        }
    };

    const handleCompleteCollection = (order: PoultryOrder) => {
        if (order.id) {
            const weight = prompt('Enter actual delivered weight (kg):', String(order.totalWeight));
            if (weight) {
                completeCollectionMutation.mutate({
                    id: order.id,
                    data: { deliveredWeight: parseFloat(weight) }
                });
            }
        }
    };

    const handleFormSubmit = (orderData: PoultryOrderInput) => {
        if (isEditing && selectedOrder?.id) {
            updateMutation.mutate({
                id: selectedOrder.id,
                data: orderData,
            });
        } else {
            createMutation.mutate({
                data: orderData,
            });
        }
    };

    const handleConfirmDelete = () => {
        if (selectedOrder?.id) {
            deleteMutation.mutate({ id: selectedOrder.id });
        }
    };

    const columns = useMemo<GridColDef[]>(
        () => [
            {
                field: 'poultryOrderCode',
                headerName: 'Order Code',
                flex: 1,
                minWidth: 150,
            },
            {
                field: 'poultryFarmName',
                headerName: 'Poultry Farm',
                flex: 1,
                minWidth: 180,
            },
            {
                field: 'date',
                headerName: 'Date',
                flex: 1,
                minWidth: 140,
                valueFormatter: (value) => {
                    if (!value) {
                        return '';
                    }
                    const date = new Date(value);
                    const day = date.getDate().toString().padStart(2, '0');
                    const month = date.toLocaleDateString('en-US', { month: 'short' });
                    const year = date.getFullYear().toString().slice(-2);
                    return `${day}/${month}/${year}`;
                },
            },
            {
                field: 'status',
                headerName: 'Status',
                width: 140,
                renderCell: (params: GridRenderCellParams<PoultryOrder>) => {
                    if (!params.value) { return null; }
                    return (
                        <Chip
                            label={params.value}
                            color={getPoultryOrderStatusColor(params.value as string)}
                            size='small'
                        />
                    );
                },
            },
            {
                field: 'registrationNumber',
                headerName: 'Vehicle',
                width: 140,
                valueFormatter: (value) => value || 'N/A',
            },
            {
                field: 'birds',
                headerName: 'Birds',
                width: 100,
                type: 'number',
            },
            {
                field: 'totalWeight',
                headerName: 'Total Weight (kg)',
                width: 150,
                type: 'number',
                valueFormatter: (value: number | undefined) => value ?? 0,
            },
            {
                field: 'averageBirdWeight',
                headerName: 'Avg Weight (kg)',
                width: 140,
                type: 'number',
                valueFormatter: (value: number | undefined) => value ?? 0,
            },
            {
                field: 'deliveredWeight',
                headerName: 'Delivered (kg)',
                width: 130,
                type: 'number',
                valueFormatter: (value: number | undefined | null) => value ? value : 'N/A',
            },
            {
                field: 'sinkagePercent',
                headerName: 'Sinkage %',
                width: 120,
                type: 'number',
                valueFormatter: (value: number | undefined | null) => value ? `${value}%` : 'N/A',
            },
            {
                field: 'billingAmount',
                headerName: 'Billing Amount (₹)',
                width: 150,
                type: 'number',
                valueFormatter: (value: number | undefined) => (value ? `${value}` : '0'),
            },
            {
                field: 'actions',
                headerName: 'Actions',
                width: 220,
                sortable: false,
                filterable: false,
                renderCell: (params: GridRenderCellParams<PoultryOrder>) => (
                    <Box>
                        {params.row.status === 'Created' && (
                            <Tooltip title='Schedule Pickup'>
                                <IconButton
                                    size='small'
                                    onClick={() => handleSchedulePickup(params.row)}
                                    color='info'
                                >
                                    <ScheduleIcon />
                                </IconButton>
                            </Tooltip>
                        )}
                        {params.row.status === 'Scheduled' && (
                            <Tooltip title='Start Collection'>
                                <IconButton
                                    size='small'
                                    onClick={() => handleStartCollection(params.row)}
                                    color='primary'
                                >
                                    <PlayArrowIcon />
                                </IconButton>
                            </Tooltip>
                        )}
                        {params.row.status === 'In Transit' && (
                            <Tooltip title='Complete Collection'>
                                <IconButton
                                    size='small'
                                    onClick={() => handleCompleteCollection(params.row)}
                                    color='success'
                                >
                                    <CheckCircleIcon />
                                </IconButton>
                            </Tooltip>
                        )}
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
        [],
    );

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ mb: 2 }}>
                <Button
                    variant='contained'
                    startIcon={<AddIcon />}
                    onClick={handleAddClick}
                    disabled={createMutation.isPending}
                >
                    Add Poultry Order
                </Button>
            </Box>

            <DataGrid
                rows={poultryOrders}
                columns={columns}
                getRowId={(row: PoultryOrder) => row.id || 0}
                initialState={{
                    pagination: {
                        paginationModel: { pageSize: 10 },
                    },
                }}
                pageSizeOptions={[5, 10, 25]}
                disableRowSelectionOnClick
            />

            <PoultryOrderForm
                open={formOpen}
                poultryOrder={isEditing ? selectedOrder : null}
                onClose={() => {
                    setFormOpen(false);
                    setSelectedOrder(null);
                    setIsEditing(false);
                }}
                onSubmit={handleFormSubmit}
                isSubmitting={createMutation.isPending || updateMutation.isPending}
            />

            <DeletePoultryOrder
                open={deleteOpen}
                poultryOrder={selectedOrder}
                onClose={() => {
                    setDeleteOpen(false);
                    setSelectedOrder(null);
                }}
                onConfirm={handleConfirmDelete}
                isDeleting={deleteMutation.isPending}
            />
        </Box>
    );
};

export default PoultryOrderList;

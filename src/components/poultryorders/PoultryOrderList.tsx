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
    getGetApiPoultryOrdersQueryKey,
} from '../../api/generated/poultry-orders/poultry-orders';
import type { PoultryOrder, PoultryOrderInput } from '../../api/generated/models';
import { useQueryClient } from '@tanstack/react-query';
import PoultryOrderForm from './PoultryOrderForm';
import DeletePoultryOrder from './DeletePoultryOrder';
import { formatDateTime } from '../../utils/dateFormat';
import { getPoultryOrderStatusColor } from '../../utils/statusColors';

interface PoultryOrderListProps {
    poultryOrders: PoultryOrder[];
}

const PoultryOrderList: FC<PoultryOrderListProps> = ({ poultryOrders }) => {
    const queryClient = useQueryClient();
    const [formOpen, setFormOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<PoultryOrder | null>(null);
    const [isEditing, setIsEditing] = useState(false);

    const createMutation = usePostApiPoultryOrders({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiPoultryOrdersQueryKey() });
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
                queryClient.invalidateQueries({ queryKey: getGetApiPoultryOrdersQueryKey() });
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
                queryClient.invalidateQueries({ queryKey: getGetApiPoultryOrdersQueryKey() });
                setDeleteOpen(false);
                setSelectedOrder(null);
            },
            onError: (error) => {
                console.error('Failed to delete poultry order:', error);
            },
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
                    if (!params.value) {return null;}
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
                field: 'collectionStartedAt',
                headerName: 'Collection Started',
                width: 160,
                valueFormatter: (value) => formatDateTime(value),
            },
            {
                field: 'deliveryStartedAt',
                headerName: 'Delivery Started',
                width: 160,
                valueFormatter: (value) => formatDateTime(value),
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
                field: 'tentativePrice',
                headerName: 'Tentative Price',
                width: 140,
                type: 'number',
                valueFormatter: (value: number | undefined) => (value ? `${value}` : '0'),
            },
            {
                field: 'tentativeAmount',
                headerName: 'Tentative Amount',
                width: 140,
                type: 'number',
                valueFormatter: (value: number | undefined) => (value ? `${value}` : '0'),
            },
            {
                field: 'billingPrice',
                headerName: 'Billing Price',
                width: 120,
                type: 'number',
                valueFormatter: (value: number | undefined) => (value ? `${value}` : '0'),
            },
            {
                field: 'billingAmount',
                headerName: 'Billing Amount',
                width: 140,
                type: 'number',
                valueFormatter: (value: number | undefined) => (value ? `${value}` : '0'),
            }, {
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
                field: 'sinkageAmount',
                headerName: 'Sinkage ₹',
                width: 120,
                type: 'number',
                valueFormatter: (value: number | undefined | null) => value ? `${value}` : 'N/A',
            },
            {
                field: 'difference',
                headerName: 'Difference',
                width: 130,
                type: 'number',
                valueFormatter: (value: number | undefined) => (value ? `${value}` : '0'),
            },
            {
                field: 'actions',
                headerName: 'Actions',
                width: 120,
                sortable: false,
                filterable: false,
                renderCell: (params: GridRenderCellParams<PoultryOrder>) => (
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

import { useState, useMemo, type FC } from 'react';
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
import DeleteIcon from '@mui/icons-material/Delete';
import {
    DataGrid,
    type GridColDef,
    type GridRenderCellParams,
} from '@mui/x-data-grid';
import { useQueryClient } from '@tanstack/react-query';
import {
    useGetApiDeliveryLineItems,
    usePostApiDeliveryLineItems,
    usePutApiDeliveryLineItemsId,
    useDeleteApiDeliveryLineItemsId,
    getGetApiDeliveryLineItemsQueryKey,
} from '../../api/generated/delivery-line-items/delivery-line-items';
import type { DeliveryLineItem, DeliveryLineItemInput } from '../../api/generated/models';
import DeliveryLineItemForm from './DeliveryLineItemForm';
import DeleteDeliveryLineItem from './DeleteDeliveryLineItem';
import { formatDateTime } from '../../utils/dateFormat';
import { getLineItemStatusColor } from '../../utils/statusColors';

const DeliveryLineItemList: FC = () => {
    const queryClient = useQueryClient();
    const { data, isLoading, isError, error } = useGetApiDeliveryLineItems();
    const [formOpen, setFormOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedLineItem, setSelectedLineItem] = useState<DeliveryLineItem | null>(null);
    const [isEditing, setIsEditing] = useState(false);

    const createMutation = usePostApiDeliveryLineItems({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiDeliveryLineItemsQueryKey() });
                setFormOpen(false);
            },
            onError: (error) => {
                console.error('Failed to create delivery line item:', error);
            },
        },
    });

    const updateMutation = usePutApiDeliveryLineItemsId({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiDeliveryLineItemsQueryKey() });
                setFormOpen(false);
                setSelectedLineItem(null);
                setIsEditing(false);
            },
            onError: (error) => {
                console.error('Failed to update delivery line item:', error);
            },
        },
    });

    const deleteMutation = useDeleteApiDeliveryLineItemsId({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiDeliveryLineItemsQueryKey() });
                setDeleteOpen(false);
                setSelectedLineItem(null);
            },
            onError: (error) => {
                console.error('Failed to delete delivery line item:', error);
            },
        },
    });

    const handleAddClick = () => {
        setSelectedLineItem(null);
        setIsEditing(false);
        setFormOpen(true);
    };

    const handleEditClick = (lineItem: DeliveryLineItem) => {
        setSelectedLineItem(lineItem);
        setIsEditing(true);
        setFormOpen(true);
    };

    const handleDeleteClick = (lineItem: DeliveryLineItem) => {
        setSelectedLineItem(lineItem);
        setDeleteOpen(true);
    };

    const handleFormSubmit = (lineItemData: DeliveryLineItemInput) => {
        if (isEditing && selectedLineItem?.id) {
            updateMutation.mutate({
                id: selectedLineItem.id as number,
                data: lineItemData,
            });
        } else {
            createMutation.mutate({
                data: lineItemData,
            });
        }
    };

    const handleConfirmDelete = () => {
        if (selectedLineItem?.id) {
            deleteMutation.mutate({ id: selectedLineItem.id as number });
        }
    };

    const columns = useMemo<GridColDef[]>(
        () => [
            {
                field: 'stopSequence',
                headerName: 'Stop #',
                width: 80,
                type: 'number',
            },
            {
                field: 'deliveryId',
                headerName: 'Delivery ID',
                width: 120,
                renderCell: (params: GridRenderCellParams<DeliveryLineItem>) => (
                    <Typography variant='body2' sx={{ fontFamily: 'monospace' }}>
                        {params.value?.toString().slice(0, 8)}...
                    </Typography>
                ),
            },
            {
                field: 'shopOrderId',
                headerName: 'Shop Order ID',
                width: 120,
                renderCell: (params: GridRenderCellParams<DeliveryLineItem>) => (
                    <Typography variant='body2' sx={{ fontFamily: 'monospace' }}>
                        {params.value?.toString().slice(0, 8)}...
                    </Typography>
                ),
            },
            {
                field: 'plannedHenCount',
                headerName: 'Planned Qty',
                width: 120,
                type: 'number',
            },
            {
                field: 'actualHenCount',
                headerName: 'Actual Qty',
                width: 120,
                renderCell: (params: GridRenderCellParams<DeliveryLineItem>) => {
                    const planned = params.row.plannedHenCount || 0;
                    const actual = params.value || 0;
                    if (!actual) {return '-';}

                    const color = actual >= planned ? 'success' : 'warning';
                    return (
                        <Chip
                            label={`${actual} / ${planned}`}
                            color={color}
                            size='small'
                        />
                    );
                },
            },
            {
                field: 'plannedWeight',
                headerName: 'Planned Weight',
                width: 140,
                valueFormatter: (value) => value ? `${value} kg` : '-',
            },
            {
                field: 'actualWeight',
                headerName: 'Actual Weight',
                width: 140,
                renderCell: (params: GridRenderCellParams<DeliveryLineItem>) => {
                    const planned = params.row.plannedWeight || 0;
                    const actual = params.value || 0;
                    if (!actual) {return '-';}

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
                field: 'status',
                headerName: 'Status',
                width: 130,
                renderCell: (params: GridRenderCellParams<DeliveryLineItem>) => {
                    if (!params.value) {return null;}
                    return (
                        <Chip
                            label={params.value}
                            color={getLineItemStatusColor(params.value as string)}
                            size='small'
                        />
                    );
                },
            },
            {
                field: 'deliveredAt',
                headerName: 'Delivered At',
                width: 160,
                valueFormatter: (value) => formatDateTime(value as string),
            },
            {
                field: 'actions',
                headerName: 'Actions',
                width: 120,
                sortable: false,
                filterable: false,
                renderCell: (params: GridRenderCellParams<DeliveryLineItem>) => (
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
                    Error loading delivery line items: {(error as Error).message}
                </Alert>
            </Box>
        );
    }

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant='h5' component='h1'>
                    Delivery Stops
                </Typography>
                <Button
                    variant='contained'
                    startIcon={<AddIcon />}
                    onClick={handleAddClick}
                    disabled={createMutation.isPending}
                >
                    Add Delivery Stop
                </Button>
            </Box>

            <DataGrid
                rows={data?.data || []}
                columns={columns}
                getRowId={(row) => row.id || 0}
                initialState={{
                    pagination: {
                        paginationModel: {
                            pageSize: 10,
                        },
                    },
                    sorting: {
                        sortModel: [{ field: 'stopSequence', sort: 'asc' }],
                    },
                }}
                pageSizeOptions={[5, 10, 25]}
                disableRowSelectionOnClick
                autoHeight
                sx={{
                    '& .MuiDataGrid-cell': {
                        py: 1,
                    },
                }}
            />

            <DeliveryLineItemForm
                open={formOpen}
                lineItem={isEditing ? selectedLineItem : null}
                onClose={() => {
                    setFormOpen(false);
                    setSelectedLineItem(null);
                    setIsEditing(false);
                }}
                onSubmit={handleFormSubmit}
                isSubmitting={createMutation.isPending || updateMutation.isPending}
            />

            <DeleteDeliveryLineItem
                open={deleteOpen}
                lineItem={selectedLineItem}
                onClose={() => {
                    setDeleteOpen(false);
                    setSelectedLineItem(null);
                }}
                onConfirm={handleConfirmDelete}
                isDeleting={deleteMutation.isPending}
            />
        </Box>
    );
};

export default DeliveryLineItemList;

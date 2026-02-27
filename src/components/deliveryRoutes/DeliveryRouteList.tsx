import { useState, useCallback, useMemo, type FC } from 'react';
import {
    Box,
    Button,
    Chip,
    Typography,
    IconButton,
    Tooltip,
    LinearProgress,
    Alert,
    Snackbar,
    TextField,
    InputAdornment,
} from '@mui/material';
import {
    DataGrid,
    type GridColDef,
    type GridRenderCellParams,
} from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useQueryClient } from '@tanstack/react-query';
import {
    usePostApiDeliveryRoutes,
    usePutApiDeliveryRoutesId,
    useDeleteApiDeliveryRoutesId,
    getGetApiDeliveryRoutesQueryKey,
} from '../../api/generated/delivery-routes/delivery-routes';
import { getGetApiOrdersQueryKey } from '../../api/generated/orders/orders';
import { getGetApiPoultryOrdersQueryKey } from '../../api/generated/poultry-orders/poultry-orders';
import type { PoultryOrder, ShopOrder } from '../../api/generated/models';
import DeliveryRouteForm from './DeliveryRouteForm';

export interface DeliveryRouteWithOrders extends Omit<PoultryOrder, 'status'> {
    assignedOrders?: ShopOrder[];
    orderCount?: number;
    status?: string;
    progress?: number;
}

const statusColors = {
    'Pending': 'default',
    'In Progress': 'warning',
    'Completed': 'success',
} as const;

interface DeliveryRouteListProps {
    routes: DeliveryRouteWithOrders[];
    poultryOrders: PoultryOrder[];
    availableOrders: ShopOrder[];
    loadingAvailableOrders: boolean;
}

const DeliveryRouteList: FC<DeliveryRouteListProps> = ({
    routes,
    poultryOrders,
    availableOrders,
    loadingAvailableOrders,
}) => {
    const queryClient = useQueryClient();
    const [formOpen, setFormOpen] = useState(false);
    const [selectedRoute, setSelectedRoute] = useState<DeliveryRouteWithOrders | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const invalidateAll = useCallback(() => {
        queryClient.invalidateQueries({ queryKey: getGetApiDeliveryRoutesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetApiOrdersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetApiPoultryOrdersQueryKey() });
    }, [queryClient]);

    const closeForm = useCallback(() => {
        setFormOpen(false);
        setSelectedRoute(null);
    }, []);

    const assignMutation = usePostApiDeliveryRoutes({
        mutation: {
            onSuccess: () => {
                invalidateAll();
                closeForm();
                setSuccessMsg('Shops assigned to delivery route successfully!');
            },
            onError: (error: any) => {
                console.error('Failed to assign orders to route:', error);
                const msg = error?.response?.data?.message || 'Failed to assign shops to route. Please try again.';
                setErrorMsg(msg);
            },
        },
    });

    const deleteMutation = useDeleteApiDeliveryRoutesId({
        mutation: {
            onSuccess: () => {
                invalidateAll();
                setSuccessMsg('Delivery route deleted (shops unassigned).');
            },
            onError: (error: any) => {
                console.error('Failed to delete route:', error);
                const msg = error?.response?.data?.message || 'Failed to delete route. It may have delivered orders.';
                setErrorMsg(msg);
            },
        },
    });

    const updateMutation = usePutApiDeliveryRoutesId({
        mutation: {
            onSuccess: () => {
                invalidateAll();
                closeForm();
                setSuccessMsg('Delivery route updated successfully!');
            },
            onError: (error: any) => {
                console.error('Failed to update route:', error);
                const msg = error?.response?.data?.message || 'Failed to update route. Please try again.';
                setErrorMsg(msg);
            },
        },
    });

    const handleAssignClick = useCallback(() => {
        setSelectedRoute(null);
        setFormOpen(true);
    }, []);

    const handleEditClick = useCallback((route: DeliveryRouteWithOrders) => {
        setSelectedRoute(route);
        setFormOpen(true);
    }, []);

    const handleDeleteClick = useCallback((id: number) => {
        if (window.confirm('Are you sure you want to delete this delivery route?\nThis will unassign all shop orders and set them back to "Ordered" status.')) {
            deleteMutation.mutate({ id });
        }
    }, [deleteMutation]);

    const handleFormSubmit = useCallback((poultryOrderCode: string, orderIds: string[]) => {
        if (selectedRoute && selectedRoute.id) {
            // EDIT: update the existing route with new order list
            updateMutation.mutate({
                id: selectedRoute.id,
                data: {
                    vehicleId: selectedRoute.vehicleId ?? undefined,
                    driverId: selectedRoute.driverId ?? undefined,
                    orderIds,
                },
            });
        } else {
            // CREATE: assign orders to a new route
            assignMutation.mutate({
                data: {
                    poultryOrderCode,
                    orderIds,
                },
            });
        }
    }, [selectedRoute, assignMutation, updateMutation]);

    const isSubmitting = assignMutation.isPending || updateMutation.isPending || deleteMutation.isPending;

    const rows = useMemo(() => {
        if (!searchQuery) return routes;
        const q = searchQuery.toLowerCase();
        return routes.filter(r =>
            r.poultryOrderCode?.toLowerCase().includes(q) ||
            r.registrationNumber?.toLowerCase().includes(q) ||
            r.driverName?.toLowerCase().includes(q)
        );
    }, [routes, searchQuery]);

    const columns = useMemo<GridColDef[]>(
        () => [
            {
                field: 'poultryOrderCode',
                headerName: 'Poultry Order Code',
                width: 180,
            },
            {
                field: 'registrationNumber',
                headerName: 'Vehicle',
                width: 150,
                renderCell: (params: GridRenderCellParams) => {
                    if (!params.value) return <Typography variant='body2' color='text.disabled'>—</Typography>;
                    return (
                        <Chip
                            label={params.value}
                            size='small'
                            variant='outlined'
                            color='primary'
                        />
                    );
                },
            },
            {
                field: 'driverName',
                headerName: 'Driver',
                flex: 1,
                minWidth: 150,
                valueFormatter: (value: string | undefined) => value || '—',
            },
            {
                field: 'orderCount',
                headerName: 'Assigned Shops',
                width: 150,
                align: 'center',
                headerAlign: 'center',
                renderCell: (params: GridRenderCellParams<DeliveryRouteWithOrders>) => (
                    <Chip
                        label={`${params.value ?? 0} shops`}
                        size='small'
                        color='info'
                    />
                ),
            },
            {
                field: 'status',
                headerName: 'Status',
                width: 140,
                renderCell: (params: GridRenderCellParams) => {
                    if (!params.value) return null;
                    const statusValue = params.value as keyof typeof statusColors;
                    const color = statusColors[statusValue] || 'default';
                    return (
                        <Chip
                            label={params.value}
                            color={color as 'success' | 'warning' | 'default'}
                            size='small'
                        />
                    );
                },
            },
            {
                field: 'progress',
                headerName: 'Progress',
                width: 180,
                renderCell: (params: GridRenderCellParams<DeliveryRouteWithOrders>) => {
                    const progress = params.value || 0;
                    return (
                        <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', gap: 1 }}>
                            <LinearProgress
                                variant='determinate'
                                value={progress}
                                sx={{ flexGrow: 1, height: 8, borderRadius: 4 }}
                            />
                            <Typography variant='body2' sx={{ minWidth: 35 }}>
                                {progress}%
                            </Typography>
                        </Box>
                    );
                },
            },
            {
                field: 'date',
                headerName: 'Date',
                width: 140,
                valueFormatter: (value: string | undefined) => {
                    if (!value) return '—';
                    const date = new Date(value);
                    return date.toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                    });
                },
            },
            {
                field: 'actions',
                headerName: 'Actions',
                width: 120,
                sortable: false,
                filterable: false,
                renderCell: (params: GridRenderCellParams<DeliveryRouteWithOrders>) => {
                    const isCompleted = params.row.status === 'Completed';
                    const routeId = params.row.id;
                    return (
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                            <Tooltip title={isCompleted ? 'Cannot edit a completed route' : 'Edit Route'}>
                                <span>
                                    <IconButton
                                        size='small'
                                        onClick={() => handleEditClick(params.row)}
                                        color='primary'
                                        disabled={isCompleted || isSubmitting}
                                    >
                                        <EditIcon fontSize='small' />
                                    </IconButton>
                                </span>
                            </Tooltip>
                            <Tooltip title={isCompleted ? 'Cannot delete a completed route' : 'Delete Route (unassign all shops)'}>
                                <span>
                                    <IconButton
                                        size='small'
                                        onClick={() => routeId && handleDeleteClick(routeId)}
                                        color='error'
                                        disabled={isCompleted || isSubmitting || !routeId}
                                    >
                                        <DeleteIcon fontSize='small' />
                                    </IconButton>
                                </span>
                            </Tooltip>
                        </Box>
                    );
                },
            },
        ],
        [handleEditClick, handleDeleteClick, isSubmitting],
    );

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography variant='h5' fontWeight={800} sx={{ color: 'text.primary', letterSpacing: -0.5 }}>
                        🚚 Delivery Routes
                    </Typography>
                    <TextField
                        size="small"
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        sx={{
                            width: 200,
                            '& .MuiInputBase-root': {
                                height: 32,
                                fontSize: '0.875rem',
                                bgcolor: 'rgba(255,255,255,0.05)',
                                borderRadius: 2,
                            }
                        }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                                </InputAdornment>
                            ),
                        }}
                    />
                </Box>
                <Button variant='contained' size="small" startIcon={<AddIcon />} onClick={handleAssignClick} disabled={isSubmitting} sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}>
                    Assign Shops to Route
                </Button>
            </Box>

            {routes.length === 0 ? (
                <Alert severity='info' sx={{ mt: 2 }}>
                    No delivery routes yet. Click <strong>Assign Shops to Route</strong> to create one.
                </Alert>
            ) : (
                <DataGrid
                    rows={rows}
                    columns={columns}
                    getRowId={(row: DeliveryRouteWithOrders) =>
                        row.id?.toString() || `route-${Math.random()}`
                    }
                    initialState={{
                        pagination: {
                            paginationModel: { pageSize: 10 },
                        },
                    }}
                    pageSizeOptions={[5, 10, 25]}
                    disableRowSelectionOnClick
                    autoHeight
                />
            )}

            {/* Form dialog */}
            {formOpen && (
                <DeliveryRouteForm
                    open={formOpen}
                    poultryOrders={poultryOrders}
                    availableOrders={availableOrders}
                    onClose={closeForm}
                    onSubmit={handleFormSubmit}
                    isSubmitting={isSubmitting}
                    loading={loadingAvailableOrders}
                    initialData={selectedRoute}
                />
            )}

            {/* Success snackbar */}
            <Snackbar
                open={!!successMsg}
                autoHideDuration={4000}
                onClose={() => setSuccessMsg(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity='success' onClose={() => setSuccessMsg(null)} sx={{ width: '100%' }}>
                    {successMsg}
                </Alert>
            </Snackbar>

            {/* Error snackbar */}
            <Snackbar
                open={!!errorMsg}
                autoHideDuration={6000}
                onClose={() => setErrorMsg(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity='error' onClose={() => setErrorMsg(null)} sx={{ width: '100%' }}>
                    {errorMsg}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default DeliveryRouteList;

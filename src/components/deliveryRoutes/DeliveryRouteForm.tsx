import { useState, useEffect, useMemo, type FC } from 'react';
import {
    Dialog,
    DialogTitle, DialogContent,
    DialogActions,
    Button,
    Box,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Checkbox,
    Typography,
    CircularProgress,
    Alert,
    useTheme,
    useMediaQuery,
} from '@mui/material';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';
import type { PoultryOrder, ShopOrder } from '../../api/generated/models';
import type { DeliveryRouteWithOrders } from './DeliveryRouteList';

interface DeliveryRouteFormProps {
    open: boolean;
    poultryOrders: PoultryOrder[];
    availableOrders: ShopOrder[];
    initialData?: DeliveryRouteWithOrders | null;
    onClose: () => void;
    onSubmit: (poultryOrderCode: string, orderIds: string[]) => void;
    isSubmitting?: boolean;
    loading?: boolean;
}

/**
 * Helper: backend returns `orderId` (lowercase d) but the OpenAPI-generated
 * TypeScript type says `orderID` (capital D). We handle both so nothing breaks
 * regardless of which casing the API actually returns.
 */
const getOrderId = (order: ShopOrder): string =>
    order.orderID || (order as any).orderId || '';

const DeliveryRouteForm: FC<DeliveryRouteFormProps> = ({
    open,
    poultryOrders,
    availableOrders,
    initialData,
    onClose,
    onSubmit,
    isSubmitting = false,
    loading = false,
}) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [selectedPoultryOrder, setSelectedPoultryOrder] = useState<string>('');
    const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);

    const isEditMode = !!initialData;

    useEffect(() => {
        if (open) {
            if (initialData) {
                // Edit mode – pre-select all currently assigned orders
                setSelectedPoultryOrder(initialData.poultryOrderCode || '');
                const assignedIds = (initialData.assignedOrders || [])
                    .map(o => getOrderId(o))
                    .filter(Boolean);
                setSelectedOrderIds(assignedIds);
            } else {
                // Create mode – start blank
                setSelectedPoultryOrder('');
                setSelectedOrderIds([]);
            }
        }
    }, [open, initialData]);

    const handleToggleOrder = (order: ShopOrder) => {
        const id = getOrderId(order);
        if (!id) {return;}
        setSelectedOrderIds(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id],
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedPoultryOrder) {
            alert('Please select a Poultry Order / Vehicle');
            return;
        }

        if (selectedOrderIds.length === 0) {
            alert('Please select at least one shop order');
            return;
        }

        onSubmit(selectedPoultryOrder, selectedOrderIds);
    };

    // Column definitions – depend on selectedOrderIds so checkboxes reflect state
    const columns = useMemo<GridColDef[]>(
        () => [
            {
                field: 'select',
                headerName: 'Select',
                width: 80,
                sortable: false,
                filterable: false,
                renderCell: (params: GridRenderCellParams<ShopOrder>) => {
                    const id = getOrderId(params.row);
                    return (
                        <Checkbox
                            checked={!!id && selectedOrderIds.includes(id)}
                            disabled={!id}
                            onChange={() => handleToggleOrder(params.row)}
                        />
                    );
                },
            },
            {
                field: 'shopName',
                headerName: 'Shop Name',
                flex: 1,
                minWidth: 150,
            },
            {
                field: 'shopCode',
                headerName: 'Shop Code',
                width: 120,
            },
            {
                field: 'orderCode',
                headerName: 'Order Code',
                width: 130,
            },
            {
                field: 'orderDate',
                headerName: 'Order Date',
                width: 140,
                valueFormatter: (value: string | undefined) => {
                    if (!value) {return '-';}
                    const date = new Date(value);
                    return date.toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                    });
                },
            },
            {
                field: 'status',
                headerName: 'Status',
                width: 120,
            },
        ],
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [selectedOrderIds],
    );

    // Filter poultry orders with vehicles assigned
    const poultryOrdersWithVehicles = poultryOrders.filter(po => po.vehicleId);

    // In edit mode combine already-assigned orders with the available pool (deduplicated)
    const displayOrders: ShopOrder[] = useMemo(() => {
        if (isEditMode && initialData?.assignedOrders) {
            const combined = [
                ...(initialData.assignedOrders || []),
                ...availableOrders,
            ];
            // Deduplicate by order ID
            const seen = new Set<string>();
            return combined.filter(order => {
                const id = getOrderId(order);
                if (!id || seen.has(id)) {return false;}
                seen.add(id);
                return true;
            });
        }
        return availableOrders;
    }, [isEditMode, initialData?.assignedOrders, availableOrders]);

    return (
        <Dialog open={open} onClose={onClose} maxWidth={isMobile ? 'xs' : 'lg'} fullWidth>
            <form onSubmit={handleSubmit}>
                <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600, px: { xs: 2, sm: 3 } }}>
                    {isEditMode ? 'Edit Delivery Route' : 'Assign Shops to Delivery Route'}
                </DialogTitle>
                <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                    <Box sx={{ display: 'grid', gap: 2, py: 2 }}>
                        {/* Poultry Order / Vehicle selector */}
                        <FormControl fullWidth required>
                            <InputLabel id='poultry-order-label'>
                                Select Poultry Order / Vehicle
                            </InputLabel>
                            <Select
                                labelId='poultry-order-label'
                                value={selectedPoultryOrder}
                                label='Select Poultry Order / Vehicle'
                                onChange={(e) => setSelectedPoultryOrder(e.target.value)}
                                disabled={isEditMode}
                                size='small'
                            >
                                {poultryOrdersWithVehicles.map((po) => (
                                    <MenuItem key={po.id} value={po.poultryOrderCode || ''}>
                                        {po.poultryOrderCode} – {po.registrationNumber || 'No Vehicle'} – {po.driverName || 'No Driver'}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {loading ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                                <CircularProgress />
                            </Box>
                        ) : (
                            <>
                                <Typography variant='h6' sx={{ mt: 1 }}>
                                    {isEditMode
                                        ? `Assigned & Available Orders (${displayOrders.length})`
                                        : `Available Shop Orders (${displayOrders.length})`}
                                </Typography>
                                <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
                                    {isEditMode
                                        ? 'The orders currently on this route are pre-selected. Add or remove shops as needed.'
                                        : 'Select shops to assign to this delivery route.'}
                                </Typography>

                                {displayOrders.length === 0 ? (
                                    <Alert severity='info'>
                                        No available shop orders to assign. All orders may already be assigned to other routes.
                                    </Alert>
                                ) : (
                                    <Box sx={{ height: 400, width: '100%' }}>
                                        <DataGrid
                                            rows={displayOrders}
                                            columns={columns}
                                            getRowId={(row: ShopOrder) =>
                                                getOrderId(row) || `tmp-${row.orderCode || Math.random()}`
                                            }
                                            initialState={{
                                                pagination: {
                                                    paginationModel: { pageSize: 10 },
                                                },
                                            }}
                                            pageSizeOptions={[5, 10, 25]}
                                            disableRowSelectionOnClick
                                            checkboxSelection={false}
                                        />
                                    </Box>
                                )}

                                {selectedOrderIds.length > 0 && (
                                    <Typography variant='body2' color='primary' sx={{ mt: 1 }}>
                                        ✓ {selectedOrderIds.length} shop order(s) selected
                                    </Typography>
                                )}
                            </>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
                    <Button onClick={onClose} disabled={isSubmitting} sx={{ width: { xs: '100%', sm: 'auto' } }}>
                        Cancel
                    </Button>
                    <Button
                        type='submit'
                        variant='contained'
                        color='primary'
                        disabled={isSubmitting || loading || selectedOrderIds.length === 0}
                        sx={{ width: { xs: '100%', sm: 'auto' } }}
                    >
                        {isSubmitting
                            ? 'Saving…'
                            : isEditMode
                                ? `Update Route (${selectedOrderIds.length} shops)`
                                : `Assign ${selectedOrderIds.length} Shop(s)`}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default DeliveryRouteForm;

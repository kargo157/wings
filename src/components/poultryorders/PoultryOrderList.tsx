import { useState, useMemo, type FC } from 'react';
import {
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Divider,
    IconButton,
    Stack,
    Tooltip,
    Typography,
    useMediaQuery,
    useTheme,
    TextField,
    InputAdornment,
} from '@mui/material';
import {
    DataGrid,
    type GridRenderCellParams,
    type GridColDef,
} from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import { FUEL_AMBER } from '../../utils/fuelEstimate';
import {
    usePostApiPoultryOrders,
    usePutApiPoultryOrdersId,
    useDeleteApiPoultryOrdersId,
    getGetApiPoultryOrdersQueryKey,
} from '../../api/generated/poultry-orders/poultry-orders';
import type { PoultryOrder, PoultryOrderInput } from '../../api/generated/models';
import { exportToCsv } from '../../utils/exportUtils';

// Extended type to include henTypeId until the openapi spec is regenerated
type PoultryOrderFormData = PoultryOrderInput & { henTypeId?: number | null };
import { useQueryClient } from '@tanstack/react-query';
import { useShopOrderEstimation } from '../../api/custom/orderEstimationApi';
import OrderEstimation from '../orders/OrderEstimation';
import PoultryOrderForm from './PoultryOrderForm';
import DeletePoultryOrder from './DeletePoultryOrder';
import { format, parseISO } from 'date-fns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

interface PoultryOrderListProps {
    poultryOrders: PoultryOrder[];
}

const PoultryOrderList: FC<PoultryOrderListProps> = ({ poultryOrders }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const queryClient = useQueryClient();
    const estimationQuery = useShopOrderEstimation();
    const [formOpen, setFormOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<PoultryOrder | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDate, setSelectedDate] = useState<string | null>(null);

    // Collect unique dates (desc) from all poultry orders
    const allDates = useMemo(() => {
        const dateSet = new Set<string>();
        poultryOrders.forEach(o => {
            if (o.date) {
                try { dateSet.add(format(parseISO(o.date), 'yyyy-MM-dd')); } catch {}
            }
        });
        return [...dateSet].sort((a, b) => b.localeCompare(a));
    }, [poultryOrders]);

    // Default to the most recent date
    const activeDate = useMemo(() => {
        if (selectedDate && allDates.includes(selectedDate)) {return selectedDate;}
        return allDates[0] || null;
    }, [selectedDate, allDates]);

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

    const handleFormSubmit = (orderData: PoultryOrderFormData) => {
        if (isEditing && selectedOrder?.id) {
            updateMutation.mutate({
                id: selectedOrder.id,
                data: orderData as PoultryOrderInput,
            });
        } else {
            createMutation.mutate({
                data: orderData as PoultryOrderInput,
            });
        }
    };

    const handleConfirmDelete = () => {
        if (selectedOrder?.id) {
            deleteMutation.mutate({ id: selectedOrder.id });
        }
    };

    const rows = useMemo(() => {
        let data = poultryOrders;
        // Filter by selected date
        if (activeDate) {
            data = data.filter(o => {
                if (!o.date) {return false;}
                try { return format(parseISO(o.date), 'yyyy-MM-dd') === activeDate; } catch { return false; }
            });
        }
        // Filter by search query
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            data = data.filter(o =>
                o.poultryOrderCode?.toLowerCase().includes(q) ||
                o.poultryFarmName?.toLowerCase().includes(q) ||
                o.registrationNumber?.toLowerCase().includes(q),
            );
        }
        return data;
    }, [poultryOrders, searchQuery, activeDate]);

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
                field: 'henTypeName',
                headerName: 'Hen Type',
                width: 130,
                valueFormatter: (value) => value || 'N/A',
            },
            {
                field: 'registrationNumber',
                headerName: 'Vehicle',
                width: 140,
                valueFormatter: (value) => value || 'N/A',
            },
            {
                field: 'status',
                headerName: 'Status',
                width: 130,
                renderCell: (params: GridRenderCellParams<PoultryOrder>) => {
                    const status = params.value as string | undefined;
                    if (!status) {return null;}
                    const color =
                        status === 'Completed' ? 'success' :
                            status === 'In Transit' ? 'info' :
                                status === 'Loaded' ? 'warning' : 'default';
                    return <Chip label={status} size='small' color={color} variant='outlined' />;
                },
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
                headerName: 'Bill Rate (₹)',
                width: 120,
                type: 'number',
                valueFormatter: (value: number | undefined) => (value ? `${value}` : '0'),
            },
            {
                field: 'billingAmount',
                headerName: 'Billing Amount (₹)',
                width: 150,
                type: 'number',
                valueFormatter: (value: number | undefined | null) => (value ? `${value}` : 'N/A'),
            },
            {
                field: 'totalRevenue',
                headerName: 'Total Rev (₹)',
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
                headerName: 'Gross Diff (₹)',
                width: 140,
                type: 'number',
                renderCell: (params: GridRenderCellParams<PoultryOrder>) => {
                    const diff = Number(params.value || 0);
                    const revenue = Number(params.row.totalRevenue || 0);
                    const pct = revenue ? ((diff / revenue) * 100).toFixed(1) : '0.0';
                    const color = diff > 0 ? 'success.main' : diff < 0 ? 'error.main' : 'inherit';
                    return <Box sx={{ color, fontWeight: 600 }}>₹{diff.toLocaleString('en-IN', { minimumFractionDigits: 2 })} <span style={{ opacity: 0.7, fontSize: '0.8em', fontWeight: 400 }}>({pct}%)</span></Box>;
                },
            },
            {
                field: 'totalExpense',
                headerName: 'Expense (₹)',
                width: 150,
                type: 'number',
                renderCell: (params: GridRenderCellParams<PoultryOrder>) => {
                    const val = Number(params.value || 0);
                    const row = params.row;
                    const amount = `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
                    if (!row.isSharedTrip) { return <Box sx={{ fontWeight: 600 }}>{amount}</Box>; }

                    // The figure changed because the journey was shared — show the
                    // whole bill and this order's share of it, so the number can be
                    // traced rather than just trusted.
                    const others = (row.tripPoultryOrderCodes || []).filter((c) => c !== row.poultryOrderCode);
                    const pct = Math.round(Number(row.expenseShareRatio || 0) * 100);
                    return (
                        <Tooltip
                            title={
                                `Shared trip: ₹${Number(row.tripExpenseTotal || 0).toLocaleString('en-IN')} total, ` +
                                `split by ${row.expenseShareBasis === 'equalSplit' ? 'equal share' : 'loaded weight'}. ` +
                                `This purchase carries ${pct}%. Also on this journey: ${others.join(', ')}`
                            }
                        >
                            <Box sx={{ display: 'flex', flexDirection: 'column', lineHeight: 1.25, py: 0.5 }}>
                                <Box sx={{ fontWeight: 600 }}>{amount}</Box>
                                <Box sx={{ fontSize: '0.68rem', color: 'text.secondary', fontWeight: 600 }}>
                                    {pct}% of ₹{Number(row.tripExpenseTotal || 0).toLocaleString('en-IN')} shared
                                </Box>
                            </Box>
                        </Tooltip>
                    );
                },
            },
            {
                field: 'distanceKm',
                headerName: 'Distance',
                width: 130,
                type: 'number',
                renderCell: (params: GridRenderCellParams<PoultryOrder>) => {
                    const val = params.value as number | null | undefined;
                    if (!val) { return <Box sx={{ color: 'text.disabled' }}>—</Box>; }
                    const row = params.row;
                    const km = `${Number(val).toLocaleString('en-IN')} km`;
                    if (!row.isSharedTrip) { return <Box>{km}</Box>; }

                    // Distance is allocated the same way expense is: every
                    // purchase rode the same truck for the same journey, so its
                    // km is its proportional share of the trip.
                    const others = (row.tripPoultryOrderCodes || []).filter((c) => c !== row.poultryOrderCode);
                    const pct = Math.round(Number(row.expenseShareRatio || 0) * 100);
                    return (
                        <Tooltip
                            title={
                                `Shared trip: ${Number(row.tripDistanceKm || 0).toLocaleString('en-IN')} km total, ` +
                                `split by ${row.expenseShareBasis === 'equalSplit' ? 'equal share' : 'loaded weight'}. ` +
                                `This purchase carries ${pct}%. Also on this journey: ${others.join(', ')}`
                            }
                        >
                            <Box sx={{ display: 'flex', flexDirection: 'column', lineHeight: 1.25, py: 0.5 }}>
                                <Box>{km}</Box>
                                <Box sx={{ fontSize: '0.68rem', color: 'text.secondary', fontWeight: 600 }}>
                                    {pct}% of {Number(row.tripDistanceKm || 0).toLocaleString('en-IN')} km shared
                                </Box>
                            </Box>
                        </Tooltip>
                    );
                },
            },
            {
                field: 'fuelCostPerKm',
                headerName: 'Fuel ₹/km',
                width: 110,
                type: 'number',
                renderCell: (params: GridRenderCellParams<PoultryOrder>) => {
                    const val = params.value as number | null | undefined;
                    if (val === null || val === undefined) { return <Box sx={{ color: 'text.disabled' }}>—</Box>; }
                    const src = params.row.fuelRateSource;
                    return (
                        <Tooltip title={src === 'fleet' ? 'Fleet-average rate (this vehicle has no mileage data yet)' : "From this vehicle's own mileage & latest diesel price"}>
                            <Box sx={{ color: FUEL_AMBER, fontWeight: 700 }}>₹{val.toFixed(2)}{src === 'fleet' ? ' *' : ''}</Box>
                        </Tooltip>
                    );
                },
            },
            {
                field: 'estimatedFuelCost',
                headerName: 'Est. Fuel (₹)',
                width: 150,
                type: 'number',
                renderCell: (params: GridRenderCellParams<PoultryOrder>) => {
                    const val = params.value as number | null | undefined;
                    if (val === null || val === undefined) { return <Box sx={{ color: 'text.disabled' }}>—</Box>; }
                    const row = params.row;
                    const amount = (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: FUEL_AMBER, fontWeight: 700 }}>
                            <LocalGasStationIcon sx={{ fontSize: 15 }} />
                            ₹{val.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                        </Box>
                    );
                    if (!row.isSharedTrip) {
                        return (
                            <Tooltip title='Estimated fuel spend for this trip = distance × vehicle ₹/km. Advisory — not included in Net Margin.'>
                                {amount}
                            </Tooltip>
                        );
                    }

                    // Fuel is allocated distance × ₹/km, so it carries the same
                    // share as Expense and Distance — shown the same way, so the
                    // three cells read as one consistent row rather than two split
                    // figures next to an unexplained third.
                    const pct = Math.round(Number(row.expenseShareRatio || 0) * 100);
                    const tripFuelTotal = row.fuelCostPerKm !== null && row.fuelCostPerKm !== undefined
                        ? row.fuelCostPerKm * (row.tripDistanceKm || 0)
                        : null;
                    return (
                        <Tooltip title={`This purchase's allocated distance (${pct}% of the trip) × vehicle ₹/km. Advisory — not included in Net Margin.`}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', lineHeight: 1.25, py: 0.5 }}>
                                {amount}
                                <Box sx={{ fontSize: '0.68rem', color: 'text.secondary', fontWeight: 600 }}>
                                    {pct}% of ₹{Math.round(tripFuelTotal || 0).toLocaleString('en-IN')} shared
                                </Box>
                            </Box>
                        </Tooltip>
                    );
                },
            },
            {
                field: 'netMargin',
                headerName: 'Net Margin (₹)',
                width: 150,
                type: 'number',
                renderCell: (params: GridRenderCellParams<PoultryOrder>) => {
                    const margin = Number(params.value || 0);
                    const color = margin > 0 ? 'success.main' : margin < 0 ? 'error.main' : 'inherit';
                    const cell = <Box sx={{ color, fontWeight: 600 }}>₹{margin.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Box>;
                    if (!params.row.isSharedTrip) { return cell; }
                    return (
                        <Tooltip title='Gross difference less this purchase&apos;s share of the shared trip cost.'>
                            {cell}
                        </Tooltip>
                    );
                },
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
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 2, sm: 2 }, mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2.5 }, width: { xs: '100%', sm: 'auto' } }}>
                    <Typography
                        variant='h4'
                        sx={{
                            fontWeight: 900,
                            color: 'text.primary',
                            letterSpacing: '-0.02em',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            fontSize: { xs: '1.25rem', sm: '2.125rem' },
                        }}
                    >
                        <Box component='span' sx={{ fontSize: '1.2em' }}>🐓</Box> Poultry Orders
                    </Typography>
                    <Button
                        variant='contained'
                        startIcon={<AddIcon />}
                        onClick={() => { setSelectedOrder(null); setIsEditing(false); setFormOpen(true); }}
                        sx={{
                            borderRadius: '10px',
                            height: { xs: 36, sm: 40 },
                            px: { xs: 1.5, sm: 2.5 },
                            fontSize: { xs: '0.75rem', sm: '0.875rem' },
                            fontWeight: 700,
                            textTransform: 'none',
                            boxShadow: '0 2px 8px rgba(99, 102, 241, 0.2)',
                            '&:hover': {
                                boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)',
                            },
                        }}
                    >
                        New Order
                    </Button>
                </Box>
                <TextField
                    size='small'
                    placeholder='Search orders...'
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    sx={{
                        width: { xs: '100%', sm: 280 },
                        '& .MuiInputBase-root': {
                            height: 44,
                            bgcolor: theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.5)' : 'rgba(255, 255, 255, 0.5)',
                            borderRadius: '14px',
                            backdropFilter: 'blur(8px)',
                            border: '1px solid rgba(255, 255, 255, 0.05)',
                        },
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position='start'>
                                <SearchIcon sx={{ fontSize: { xs: 18, sm: 20 }, color: 'text.secondary', ml: 0.5 }} />
                            </InputAdornment>
                        ),
                    }}
                />
            </Box>

            {/* Premium Date Navigation Bar */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, mb: 4, overflowX: 'auto', pb: 1, py: 1, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                        label='Filter by Date'
                        value={activeDate ? parseISO(activeDate) : null}
                        onChange={(date) => {
                            if (date) {
                                try { setSelectedDate(format(date, 'yyyy-MM-dd')); } catch {}
                            }
                        }}
                        slotProps={{
                            textField: {
                                size: 'small',
                                sx: {
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '14px',
                                        height: 44,
                                        bgcolor: theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.5)' : 'rgba(255, 255, 255, 0.5)',
                                        '& fieldset': { border: '1px solid rgba(255, 255, 255, 0.05)' },
                                        width: { xs: 'auto', sm: '180px' },
                                        minWidth: { xs: '120px', sm: '180px' },
                                    },
                                },
                            },
                        }}
                    />
                </LocalizationProvider>
                <Divider orientation='vertical' flexItem sx={{ height: 32, mx: 1, my: 'auto', display: { xs: 'none', sm: 'block' } }} />
                <Stack direction='row' spacing={{ xs: 0.75, sm: 1.5 }}>
                    {allDates.slice(0, 5).map(dateStr => {
                        const isSelected = dateStr === activeDate;
                        const parsed = parseISO(dateStr);
                        return (
                            <Box
                                key={dateStr}
                                onClick={() => setSelectedDate(dateStr)}
                                sx={{
                                    px: { xs: 1.5, sm: 2.5 },
                                    py: { xs: 0.8, sm: 1.2 },
                                    borderRadius: '14px',
                                    border: '1px solid',
                                    borderColor: isSelected ? 'primary.main' : 'rgba(255, 255, 255, 0.03)',
                                    bgcolor: isSelected ? 'rgba(99, 102, 241, 0.15)' : 'rgba(30, 41, 59, 0.3)',
                                    color: isSelected ? 'primary.main' : 'text.secondary',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                    whiteSpace: 'nowrap',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    minWidth: { xs: 65, sm: 80 },
                                    '&:hover': { 
                                        bgcolor: isSelected ? 'rgba(99, 102, 241, 0.2)' : 'rgba(30, 41, 59, 0.5)',
                                        transform: 'translateY(-2px)',
                                        boxShadow: isSelected ? '0 10px 15px -3px rgba(99, 102, 241, 0.2)' : 'none',
                                    },
                                }}
                            >
                                <Typography variant='caption' sx={{ fontSize: '0.7rem', textTransform: 'uppercase', opacity: 0.7, fontWeight: 700 }}>
                                    {format(parsed, 'EEE')}
                                </Typography>
                                <Typography variant='body2' sx={{ fontWeight: 800, fontSize: '0.95rem' }}>
                                    {format(parsed, 'MMM d')}
                                </Typography>
                            </Box>
                        );
                    })}
                </Stack>
                <Button
                    variant='outlined'
                    startIcon={<AddIcon />}
                    onClick={handleAddClick}
                    sx={{
                        borderRadius: '14px',
                        height: { xs: 40, sm: 48 },
                        px: { xs: 2, sm: 3 },
                        ml: { xs: 0, sm: 'auto' },
                        width: { xs: '100%', sm: 'auto' },
                        borderWidth: '2px',
                        fontSize: { xs: '0.875rem', sm: '1rem' },
                        '&:hover': { borderWidth: '2px' },
                    }}
                >
                    New Poultry Order
                </Button>
                <Button
                    variant='outlined'
                    onClick={() => exportToCsv('poultry-orders', rows.map(o => ({
                        poultryOrderCode: o.poultryOrderCode ?? '',
                        date: o.date ? format(parseISO(o.date), 'yyyy-MM-dd') : '',
                        poultryFarmName: o.poultryFarmName ?? '',
                        registrationNumber: o.registrationNumber ?? '',
                        driverName: o.driverName ?? '',
                        birds: o.birds ?? 0,
                        totalWeight: o.totalWeight ?? '',
                        deliveredWeight: o.deliveredWeight ?? '',
                        tentativePrice: o.tentativePrice ?? '',
                        tentativeAmount: o.tentativeAmount ?? '',
                        billingPrice: o.billingPrice ?? '',
                        billingAmount: o.billingAmount ?? '',
                        totalRevenue: o.totalRevenue ?? '',
                        difference: o.difference ?? '',
                        totalExpense: o.totalExpense ?? '',
                        // Export the working, not just the result — a shared figure
                        // is unreadable in a spreadsheet without its basis.
                        tripExpenseTotal: o.tripExpenseTotal ?? '',
                        expenseSharePct: typeof o.expenseShareRatio === 'number' ? (o.expenseShareRatio * 100).toFixed(1) : '',
                        sharedWith: (o.tripPoultryOrderCodes || []).filter((c) => c !== o.poultryOrderCode).join(' | '),
                        distanceKm: o.distanceKm ?? '',
                        tripDistanceKm: o.tripDistanceKm ?? '',
                        fuelCostPerKm: typeof o.fuelCostPerKm === 'number' ? o.fuelCostPerKm.toFixed(2) : '',
                        estimatedFuelCost: o.estimatedFuelCost ?? '',
                        netMargin: o.netMargin ?? '',
                        status: o.status ?? '',
                    })), [
                        { key: 'poultryOrderCode', label: 'Order Code' },
                        { key: 'date', label: 'Date' },
                        { key: 'poultryFarmName', label: 'Farm' },
                        { key: 'registrationNumber', label: 'Vehicle' },
                        { key: 'driverName', label: 'Driver' },
                        { key: 'birds', label: 'Birds' },
                        { key: 'totalWeight', label: 'Total Weight (kg)' },
                        { key: 'deliveredWeight', label: 'Delivered Weight (kg)' },
                        { key: 'tentativePrice', label: 'Tentative Price' },
                        { key: 'tentativeAmount', label: 'Tentative Amount' },
                        { key: 'billingPrice', label: 'Billing Price' },
                        { key: 'billingAmount', label: 'Billing Amount' },
                        { key: 'totalRevenue', label: 'Total Revenue' },
                        { key: 'difference', label: 'Gross Difference' },
                        { key: 'totalExpense', label: 'Expense (allocated)' },
                        { key: 'tripExpenseTotal', label: 'Trip Expense Total' },
                        { key: 'expenseSharePct', label: 'Expense Share %' },
                        { key: 'sharedWith', label: 'Shared With' },
                        { key: 'distanceKm', label: 'Distance (allocated km)' },
                        { key: 'tripDistanceKm', label: 'Trip Distance Total (km)' },
                        { key: 'fuelCostPerKm', label: 'Fuel Rate (₹/km)' },
                        { key: 'estimatedFuelCost', label: 'Est. Fuel Cost (₹)' },
                        { key: 'netMargin', label: 'Net Margin' },
                        { key: 'status', label: 'Status' },
                    ])}
                    sx={{
                        borderRadius: '14px',
                        height: { xs: 40, sm: 48 },
                        px: { xs: 2, sm: 3 },
                        width: { xs: '100%', sm: 'auto' },
                        borderWidth: '2px',
                        fontSize: { xs: '0.875rem', sm: '1rem' },
                        '&:hover': { borderWidth: '2px' },
                    }}
                >
                    Export
                </Button>
            </Box>

            <Box sx={{ mb: 3 }}>
                <OrderEstimation
                    data={estimationQuery.data?.data}
                    isLoading={estimationQuery.isLoading}
                    error={estimationQuery.error}
                />
            </Box>

            {activeDate && (
                <Typography variant='subtitle1' fontWeight='bold' sx={{ color: 'text.primary', mb: 2 }}>
                    {format(parseISO(activeDate), 'MMMM d')} Poultry Orders
                </Typography>
            )}

            {isMobile ? (
                <Stack spacing={1.2}>
                    {rows.map((order) => {
                        const orderDate = order.date
                            ? new Date(order.date).toLocaleDateString('en-US', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                            })
                            : '-';
                        return (
                            <Card key={order.id || order.poultryOrderCode} variant='outlined'>
                                <CardContent sx={{ pb: '12px !important' }}>
                                    <Stack spacing={1}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                                                {order.poultryOrderCode || 'PO'}
                                            </Typography>
                                            <Typography variant='caption' color='text.secondary'>
                                                {orderDate}
                                            </Typography>
                                        </Box>
                                        <Typography variant='body2' color='text.secondary'>
                                            Farm: {order.poultryFarmName || '-'}
                                        </Typography>
                                        <Divider />
                                        <Typography variant='body2'>
                                            Vehicle: {order.registrationNumber || 'N/A'}
                                        </Typography>
                                        <Typography variant='body2'>
                                            Birds: {order.birds || 0}
                                        </Typography>
                                        <Typography variant='body2'>
                                            Total Weight: {order.totalWeight || 0} kg
                                        </Typography>
                                        <Typography variant='body2'>
                                            Billing Amount: {order.billingAmount ?? 'N/A'}
                                        </Typography>
                                        <Typography variant='body2'>
                                            Total Rev: {order.totalRevenue || 0}
                                        </Typography>
                                        <Typography variant='body2'>
                                            Expense: ₹{Number(order.totalExpense || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                        </Typography>
                                        {order.isSharedTrip && (
                                            <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 600, mt: -0.75 }}>
                                                {Math.round(Number(order.expenseShareRatio || 0) * 100)}% share of ₹
                                                {Number(order.tripExpenseTotal || 0).toLocaleString('en-IN')} shared with{' '}
                                                {(order.tripPoultryOrderCodes || []).filter((c) => c !== order.poultryOrderCode).join(', ')}
                                            </Typography>
                                        )}
                                        <Typography variant='body2' sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: FUEL_AMBER, fontWeight: 600 }}>
                                            <LocalGasStationIcon sx={{ fontSize: 15 }} />
                                            Est. Fuel: {typeof order.estimatedFuelCost === 'number' ? `₹${order.estimatedFuelCost.toLocaleString('en-IN', { maximumFractionDigits: 0 })}` : '—'}
                                            {order.distanceKm ? ` (${Number(order.distanceKm).toLocaleString('en-IN')} km)` : ''}
                                        </Typography>
                                        <Typography
                                            variant='body2'
                                            sx={{
                                                fontWeight: 700,
                                                color: Number(order.netMargin || 0) > 0 ? 'success.main' : Number(order.netMargin || 0) < 0 ? 'error.main' : 'text.primary',
                                            }}
                                        >
                                            Net Margin: ₹{Number(order.netMargin || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                        </Typography>
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                                            <Tooltip title='Edit'>
                                                <IconButton
                                                    size='small'
                                                    onClick={() => handleEditClick(order)}
                                                    color='primary'
                                                >
                                                    <EditIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title='Delete'>
                                                <IconButton
                                                    size='small'
                                                    onClick={() => handleDeleteClick(order)}
                                                    color='error'
                                                >
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </Card>
                        );
                    })}
                </Stack>
            ) : (
                <Card sx={{ overflow: 'hidden' }}>
                    <DataGrid
                        rows={rows}
                        columns={columns}
                        getRowId={(row: PoultryOrder) => row.id || 0}
                        initialState={{
                            pagination: {
                                paginationModel: { pageSize: 15 },
                            },
                        }}
                        pageSizeOptions={[15, 30, 50]}
                        sx={{
                            '& .MuiDataGrid-cell': {
                                display: 'flex',
                                alignItems: 'center',
                                minHeight: '60px',
                            },
                            '& .MuiDataGrid-row': {
                                minHeight: '60px !important',
                            },
                        }}
                    />
                </Card>
            )}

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

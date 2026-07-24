import { useState } from 'react';
import { Box, Button, Card, CardContent, CircularProgress, Stack, Typography } from '@mui/material';
import { AppDatePicker } from '../components/common/AppDatePickers';
import AssessmentIcon from '@mui/icons-material/Assessment';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ScaleIcon from '@mui/icons-material/Scale';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import PetsIcon from '@mui/icons-material/Pets';
import MoneyOffIcon from '@mui/icons-material/MoneyOff';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import RouteIcon from '@mui/icons-material/Route';
import SpeedIcon from '@mui/icons-material/Speed';

import { useGetApiPoultryStats } from '../api/generated/poultry-stats/poultry-stats';
import { useGetApiPoultryOrders } from '../api/generated/poultry-orders/poultry-orders';
import { FUEL_AMBER } from '../utils/fuelEstimate';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subDays } from 'date-fns';

export default function PoultryStats() {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [filterType, setFilterType] = useState<'all' | 'week' | 'month' | 'custom'>('all');

    const handleFilterChange = (type: 'all' | 'week' | 'month' | 'custom') => {
        setFilterType(type);
        const today = new Date();

        if (type === 'all') {
            setStartDate('');
            setEndDate('');
        } else if (type === 'week') {
            // Last week: Monday to Sunday
            const lastMonday = startOfWeek(subDays(today, 7), { weekStartsOn: 1 });
            const lastSunday = endOfWeek(subDays(today, 7), { weekStartsOn: 1 });
            setStartDate(format(lastMonday, 'yyyy-MM-dd'));
            setEndDate(format(lastSunday, 'yyyy-MM-dd'));
        } else if (type === 'month') {
            // Last month: anchor on the previous month's last day so this
            // works on every day of the current month
            const lastMonth = subDays(startOfMonth(today), 1);
            setStartDate(format(startOfMonth(lastMonth), 'yyyy-MM-dd'));
            setEndDate(format(endOfMonth(lastMonth), 'yyyy-MM-dd'));
        } else if (type === 'custom') {
            // Keep existing values for custom
        }
    };

    const params = {
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
    };
    const { data: statsData, isLoading: isLoadingStats, isError } = useGetApiPoultryStats(params);
    const { data: ordersData, isLoading: isLoadingOrders } = useGetApiPoultryOrders(params);

    if (isLoadingStats) {return <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>;}
    if (isError || !statsData?.data) {return <Typography color='error' sx={{ p: 5 }}>Failed to load poultry stats.</Typography>;}

    const stats = statsData.data;
    const ordersArray = ordersData?.data ?? [];

    // Fuel estimate totals now come straight from the API (single source of truth).
    const fuelTotals = {
        distanceKm: Number(stats.totalDistanceKm || 0),
        estFuel: Number(stats.totalEstimatedFuelCost || 0),
        avgPerKm: typeof stats.avgFuelCostPerKm === 'number' ? stats.avgFuelCostPerKm : null,
    };
    const marginAfterFuel = Number(stats.differenceAmount || 0) - fuelTotals.estFuel;

    const marginPct = stats.differenceAmount && stats.totalRevenue
        ? ((stats.differenceAmount / stats.totalRevenue) * 100).toFixed(2)
        : '0.00';
    const expensePct = stats.totalExpenseAmount && stats.totalRevenue
        ? ((stats.totalExpenseAmount / stats.totalRevenue) * 100).toFixed(2)
        : '0.00';

    const kpiCards = [
        { title: 'Total Orders', value: stats.totalOrders?.toLocaleString(), icon: <AssessmentIcon fontSize='medium' color='primary' /> },
        { title: 'Total Birds', value: stats.totalBirds?.toLocaleString(), icon: <PetsIcon fontSize='medium' color='secondary' /> },
        { title: 'Total Net Wt (kg)', value: stats.totalWeight?.toLocaleString('en-IN', { minimumFractionDigits: 2 }), icon: <ScaleIcon fontSize='medium' color='info' /> },
        { title: 'Avg Bird Wt (kg)', value: stats.averageBirdWeight?.toLocaleString('en-IN', { minimumFractionDigits: 2 }), icon: <TrendingUpIcon fontSize='medium' color='success' /> },
        { title: 'Delivered Wt (kg)', value: stats.totalDeliveredWeight?.toLocaleString('en-IN', { minimumFractionDigits: 2 }), icon: <ScaleIcon fontSize='medium' color='warning' /> },
        { title: 'Total Revenue (₹)', value: stats.totalRevenue?.toLocaleString('en-IN', { minimumFractionDigits: 2 }), icon: <AttachMoneyIcon fontSize='medium' color='success' /> },
        { title: 'Billing Amount (₹)', value: stats.totalBillingAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 }), icon: <AttachMoneyIcon fontSize='medium' color='info' /> },
        { title: 'Total Expenses (₹)', value: `${stats.totalExpenseAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })} (${expensePct}%)`, icon: <MoneyOffIcon fontSize='medium' color='error' /> },
        { title: 'Net Margin/Diff (₹)', value: `${stats.differenceAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })} (${marginPct}%)`, icon: <AttachMoneyIcon fontSize='medium' sx={{ color: stats.differenceAmount && stats.differenceAmount > 0 ? 'success.main' : 'error.main' }} /> },
    ];

    const columns: GridColDef[] = [
        { field: 'date', headerName: 'Date', width: 110, valueGetter: (val) => val ? format(new Date(val), 'dd-MM-yyyy') : '-' },
        { field: 'poultryOrderCode', headerName: 'Order Code', width: 140 },
        { field: 'poultryFarmName', headerName: 'Farm', flex: 1, minWidth: 150 },
        { field: 'birds', headerName: 'Birds', width: 90, type: 'number' },
        { field: 'totalWeight', headerName: 'Net Wt.', width: 110, type: 'number', valueFormatter: (val) => val ? `${Number(val).toFixed(2)} kg` : '-' },
        { field: 'averageBirdWeight', headerName: 'Avg Bird (kg)', width: 130, type: 'number', valueFormatter: (val) => val ? Number(val).toFixed(2) : '-' },
        { field: 'tentativePrice', headerName: 'Mkt Rate', width: 110, type: 'number', valueFormatter: (val) => val ? `₹${Number(val).toFixed(2)}` : '-' },
        { field: 'billingPrice', headerName: 'Bill Rate', width: 110, type: 'number', valueFormatter: (val) => val ? `₹${Number(val).toFixed(2)}` : '-' },
        { field: 'billingAmount', headerName: 'Billing Amount (₹)', width: 150, type: 'number', valueFormatter: (val) => val ? `₹${Number(val).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-' },
        { field: 'totalRevenue', headerName: 'Total Rev (₹)', width: 130, type: 'number', valueFormatter: (val) => val ? `₹${Number(val).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-' },
        { field: 'difference', headerName: 'Gross Diff (₹)', width: 130, type: 'number', valueFormatter: (val) => val ? `₹${Number(val).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-' },
        {
            field: 'totalExpense', headerName: 'Expense (₹)', width: 130, type: 'number', renderCell: (params) => {
                const exp = Number(params.value || 0);
                const revenue = Number(params.row.totalRevenue || 0);
                const pct = revenue ? ((exp / revenue) * 100).toFixed(1) : '0.0';
                return <Box>₹{exp.toFixed(2)} <span style={{ opacity: 0.6, fontSize: '0.8em' }}>({pct}%)</span></Box>;
            },
        },
        {
            field: 'distanceKm', headerName: 'Distance', width: 110, type: 'number',
            valueFormatter: (val) => (val ? `${Number(val).toLocaleString('en-IN')} km` : '—'),
        },
        {
            field: 'estimatedFuelCost', headerName: 'Est. Fuel (₹)', width: 130, type: 'number',
            renderCell: (params) => {
                const v = params.value as number | null | undefined;
                if (v === null || v === undefined) { return <span style={{ opacity: 0.5 }}>—</span>; }
                return <Box sx={{ color: FUEL_AMBER, fontWeight: 600 }}>₹{v.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</Box>;
            },
        },
        {
            field: 'netMargin', headerName: 'Net Margin (₹)', width: 150, type: 'number', renderCell: (params) => {
                const margin = Number(params.value || 0);
                const revenue = Number(params.row.totalRevenue || 0);
                const pct = revenue ? ((margin / revenue) * 100).toFixed(1) : '0.0';
                const color = margin > 0 ? 'success.main' : margin < 0 ? 'error.main' : 'inherit';
                return <Box sx={{ color, fontWeight: 600 }}>₹{margin.toLocaleString('en-IN', { minimumFractionDigits: 2 })} <span style={{ opacity: 0.7, fontSize: '0.8em', fontWeight: 400 }}>({pct}%)</span></Box>;
            },
        },
    ];

    return (
        <Box sx={{ p: { xs: 2, md: 4 } }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent='space-between' alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2} sx={{ mb: 4 }}>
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
                    <Box component='span' sx={{ fontSize: '1.2em' }}>📈</Box> Poultry Stats
                </Typography>
                <Stack direction='column' spacing={1.5} sx={{ width: { xs: '100%', sm: 'auto' } }}>
                    {/* Filter preset buttons */}
                    <Stack direction='row' spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                        <Button
                            size='small'
                            variant={filterType === 'all' ? 'contained' : 'outlined'}
                            onClick={() => handleFilterChange('all')}
                            sx={{
                                textTransform: 'none',
                                fontWeight: filterType === 'all' ? 700 : 500,
                            }}
                        >
                            All time
                        </Button>
                        <Button
                            size='small'
                            variant={filterType === 'week' ? 'contained' : 'outlined'}
                            onClick={() => handleFilterChange('week')}
                            sx={{
                                textTransform: 'none',
                                fontWeight: filterType === 'week' ? 700 : 500,
                            }}
                        >
                            Last week
                        </Button>
                        <Button
                            size='small'
                            variant={filterType === 'month' ? 'contained' : 'outlined'}
                            onClick={() => handleFilterChange('month')}
                            sx={{
                                textTransform: 'none',
                                fontWeight: filterType === 'month' ? 700 : 500,
                            }}
                        >
                            Last month
                        </Button>
                        <Button
                            size='small'
                            variant={filterType === 'custom' ? 'contained' : 'outlined'}
                            onClick={() => setFilterType('custom')}
                            sx={{
                                textTransform: 'none',
                                fontWeight: filterType === 'custom' ? 700 : 500,
                            }}
                        >
                            Custom
                        </Button>
                    </Stack>

                    {/* Custom date inputs - only show when custom filter selected */}
                    {filterType === 'custom' && (
                        <Stack direction='row' spacing={1} alignItems='center'>
                            <AppDatePicker
                                size='small' label='From' value={startDate}
                                onChange={setStartDate}
                                sx={{ width: 180 }}
                            />
                            <AppDatePicker
                                size='small' label='To' value={endDate}
                                onChange={setEndDate}
                                sx={{ width: 180 }}
                            />
                        </Stack>
                    )}
                </Stack>
            </Stack>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2 }}>
                {kpiCards.map((card, idx) => (
                    <Box key={idx}>
                        <Card sx={{
                            borderRadius: 2,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            bgcolor: 'background.paper',
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' },
                            height: '100%',
                            border: '1px solid',
                            borderColor: 'divider',
                        }}>
                            <CardContent sx={{ display: 'flex', alignItems: 'center', p: 2, '&:last-child': { pb: 2 } }}>
                                <Box sx={{ mr: 2, p: 1, borderRadius: '50%', bgcolor: 'action.hover', display: 'flex' }}>
                                    {card.icon}
                                </Box>
                                <Box>
                                    <Typography variant='caption' color='text.secondary' sx={{ textTransform: 'uppercase', letterSpacing: 0.5, mb: 0.2, fontWeight: 700, display: 'block' }}>
                                        {card.title}
                                    </Typography>
                                    <Typography variant='subtitle1' sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                                        {card.value}
                                    </Typography>
                                </Box>
                            </CardContent>
                        </Card>
                    </Box>
                ))}
            </Box>

            {/* ── Fuel Cost Estimate (advisory) ── */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mt: 4, mb: 1.5 }}>
                <LocalGasStationIcon sx={{ color: FUEL_AMBER }} />
                <Typography variant='h6' sx={{ fontWeight: 'bold' }}>Fuel Cost Estimate</Typography>
                <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 500 }}>
                    advisory · distance (delivery start→end KM) × vehicle ₹/km · not included in Net Margin
                </Typography>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2 }}>
                {[
                    { title: 'Total Distance', value: `${fuelTotals.distanceKm.toLocaleString('en-IN')} km`, icon: <RouteIcon fontSize='medium' sx={{ color: FUEL_AMBER }} />, color: 'text.primary' },
                    { title: 'Est. Fuel Cost (₹)', value: `₹${fuelTotals.estFuel.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, icon: <LocalGasStationIcon fontSize='medium' sx={{ color: FUEL_AMBER }} />, color: FUEL_AMBER },
                    { title: 'Avg Fuel Rate', value: fuelTotals.avgPerKm ? `₹${fuelTotals.avgPerKm.toFixed(2)}/km` : '—', icon: <SpeedIcon fontSize='medium' sx={{ color: FUEL_AMBER }} />, color: 'text.primary' },
                    { title: 'Margin after Est. Fuel (₹)', value: `₹${marginAfterFuel.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, icon: <TrendingUpIcon fontSize='medium' sx={{ color: marginAfterFuel >= 0 ? 'success.main' : 'error.main' }} />, color: marginAfterFuel >= 0 ? 'success.main' : 'error.main' },
                ].map((card, idx) => (
                    <Box key={idx}>
                        <Card sx={{
                            borderRadius: 2,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            bgcolor: 'background.paper',
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' },
                            height: '100%',
                            border: '1px solid',
                            borderColor: 'divider',
                            borderTop: `3px solid ${FUEL_AMBER}`,
                        }}>
                            <CardContent sx={{ display: 'flex', alignItems: 'center', p: 2, '&:last-child': { pb: 2 } }}>
                                <Box sx={{ mr: 2, p: 1, borderRadius: '50%', bgcolor: 'action.hover', display: 'flex' }}>
                                    {card.icon}
                                </Box>
                                <Box>
                                    <Typography variant='caption' color='text.secondary' sx={{ textTransform: 'uppercase', letterSpacing: 0.5, mb: 0.2, fontWeight: 700, display: 'block' }}>
                                        {card.title}
                                    </Typography>
                                    <Typography variant='subtitle1' sx={{ fontWeight: 800, lineHeight: 1.2, color: card.color }}>
                                        {card.value}
                                    </Typography>
                                </Box>
                            </CardContent>
                        </Card>
                    </Box>
                ))}
            </Box>

            {/* ── Per-Order Stats ── */}
            <Typography variant='h6' sx={{ mt: 4, mb: 2, fontWeight: 'bold' }}>Per-Order Breakdown</Typography>
            <Card sx={{ borderRadius: 2, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
                <DataGrid
                    rows={ordersArray}
                    columns={columns}
                    loading={isLoadingOrders}
                    initialState={{ pagination: { paginationModel: { pageSize: 15 } } }}
                    pageSizeOptions={[15, 30, 50]}
                    disableRowSelectionOnClick
                    density='compact'
                    sx={{
                        border: 'none',
                    }}
                />
            </Card>
        </Box>
    );
}

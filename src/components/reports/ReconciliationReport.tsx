import { useState } from 'react';
import { Box, Button, Card, Chip, CircularProgress, Stack, TextField, Typography } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import DownloadIcon from '@mui/icons-material/Download';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subDays } from 'date-fns';

import { useGetApiPoultryOrdersReconciliation } from '../../api/generated/poultry-orders/poultry-orders';
import type { ReconciliationRow } from '../../api/generated/models';
import { exportToCsv, formatInr } from '../../utils/exportUtils';

export default function ReconciliationReport() {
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
    const { data, isLoading, isError } = useGetApiPoultryOrdersReconciliation(params);

    const rows = data?.data ?? [];
    const totals = data?.totals;

    const columns: GridColDef<ReconciliationRow>[] = [
        { field: 'date', headerName: 'Date', width: 110, valueGetter: (val) => val ? format(new Date(val), 'dd-MM-yyyy') : '-' },
        { field: 'poultryOrderCode', headerName: 'Order Code', width: 130 },
        { field: 'poultryFarmName', headerName: 'Farm', flex: 1, minWidth: 140 },
        { field: 'registrationNumber', headerName: 'Vehicle', width: 140 },
        { field: 'driverName', headerName: 'Driver', width: 130 },
        { field: 'birdsLoaded', headerName: 'Loaded', width: 90, type: 'number' },
        { field: 'birdsSold', headerName: 'Sold', width: 90, type: 'number' },
        {
            field: 'birdsUnaccounted', headerName: 'Unaccounted', width: 120, type: 'number',
            renderCell: (p) => (
                <Box sx={{ fontWeight: 700, color: Number(p.value) > 0 ? 'error.main' : Number(p.value) < 0 ? 'warning.main' : 'success.main' }}>
                    {String(p.value ?? 0)}
                </Box>
            ),
        },
        {
            field: 'sinkagePercent', headerName: 'Sinkage %', width: 110, type: 'number',
            // Weight-based sinkage is meaningless until the truck finishes
            // its route — undelivered load is not sinkage.
            renderCell: (p) =>
                p.row.status === 'Completed' && p.value !== null && p.value !== undefined
                    ? `${Number(p.value).toFixed(2)}%`
                    : '—',
        },
        { field: 'salesAmount', headerName: 'Sales (₹)', width: 130, type: 'number', valueFormatter: (val) => formatInr(typeof val === 'number' ? val : 0) },
        { field: 'status', headerName: 'Status', width: 110 },
    ];

    const handleCsv = () => {
        exportToCsv('bird-reconciliation', rows.map((r) => ({
            date: r.date ? format(new Date(r.date), 'yyyy-MM-dd') : '',
            poultryOrderCode: r.poultryOrderCode ?? '',
            poultryFarmName: r.poultryFarmName ?? '',
            registrationNumber: r.registrationNumber ?? '',
            driverName: r.driverName ?? '',
            birdsLoaded: r.birdsLoaded ?? 0,
            birdsSold: r.birdsSold ?? 0,
            birdsUnaccounted: r.birdsUnaccounted ?? 0,
            sinkagePercent: r.sinkagePercent ?? '',
            salesAmount: r.salesAmount ?? 0,
            status: r.status ?? '',
        })), [
            { key: 'date', label: 'Date' },
            { key: 'poultryOrderCode', label: 'Order Code' },
            { key: 'poultryFarmName', label: 'Farm' },
            { key: 'registrationNumber', label: 'Vehicle' },
            { key: 'driverName', label: 'Driver' },
            { key: 'birdsLoaded', label: 'Birds Loaded' },
            { key: 'birdsSold', label: 'Birds Sold' },
            { key: 'birdsUnaccounted', label: 'Unaccounted' },
            { key: 'sinkagePercent', label: 'Sinkage %' },
            { key: 'salesAmount', label: 'Sales Amount' },
            { key: 'status', label: 'Status' },
        ]);
    };

    return (
        <Box>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent='space-between' alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2} sx={{ mb: 2 }}>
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
                        <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap' useFlexGap>
                            <TextField
                                type='date' size='small' label='From' value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                InputLabelProps={{ shrink: true }}
                            />
                            <TextField
                                type='date' size='small' label='To' value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                InputLabelProps={{ shrink: true }}
                            />
                            {totals && (
                                <Chip
                                    label={`Unaccounted birds: ${totals.birdsUnaccounted ?? 0}`}
                                    color={Number(totals.birdsUnaccounted) > 0 ? 'error' : 'success'}
                                    sx={{ fontWeight: 700 }}
                                />
                            )}
                        </Stack>
                    )}

                    {/* Show chip for non-custom filters */}
                    {filterType !== 'custom' && totals && (
                        <Chip
                            label={`Unaccounted birds: ${totals.birdsUnaccounted ?? 0}`}
                            color={Number(totals.birdsUnaccounted) > 0 ? 'error' : 'success'}
                            sx={{ fontWeight: 700, alignSelf: 'flex-start' }}
                        />
                    )}
                </Stack>
                <Button startIcon={<DownloadIcon />} onClick={handleCsv} variant='outlined' size='small'>Export CSV</Button>
            </Stack>

            {isLoading && <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>}
            {isError && <Typography color='error' sx={{ p: 3 }}>Failed to load reconciliation.</Typography>}

            {!isLoading && !isError && (
                <Card sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                    <DataGrid
                        rows={rows}
                        columns={columns}
                        getRowId={(r) => r.poultryOrderId ?? 0}
                        initialState={{ pagination: { paginationModel: { pageSize: 15 } } }}
                        pageSizeOptions={[15, 30, 50]}
                        disableRowSelectionOnClick
                        density='compact'
                        sx={{ border: 'none' }}
                    />
                </Card>
            )}
        </Box>
    );
}

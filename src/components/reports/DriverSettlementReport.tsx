import { useState } from 'react';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subDays } from 'date-fns';
import {
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import DownloadIcon from '@mui/icons-material/Download';
import AddIcon from '@mui/icons-material/Add';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';

import {
    useGetApiCollectionsDriverSettlement,
    usePostApiCollectionsDriverSettlement,
    getGetApiCollectionsDriverSettlementQueryKey,
} from '../../api/generated/collections/collections';
import { useGetApiUsers } from '../../api/generated/users/users';
import type { DriverSettlementRow } from '../../api/generated/models';
import { exportToCsv, formatInr } from '../../utils/exportUtils';

const todayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const money = (v: unknown) => formatInr(typeof v === 'number' ? v : 0);

export default function DriverSettlementReport() {
    const [startDate, setStartDate] = useState(todayStr());
    const [endDate, setEndDate] = useState(todayStr());
    const [filterType, setFilterType] = useState<'today' | 'week' | 'month' | 'custom'>('today');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [driverId, setDriverId] = useState<number | ''>('');
    const [amount, setAmount] = useState('');
    const [notes, setNotes] = useState('');

    const handleFilterChange = (type: 'today' | 'week' | 'month' | 'custom') => {
        setFilterType(type);
        const today = new Date();

        if (type === 'today') {
            setStartDate(todayStr());
            setEndDate(todayStr());
        } else if (type === 'week') {
            // Last week: Monday to Sunday
            const lastMonday = startOfWeek(subDays(today, 7), { weekStartsOn: 1 });
            const lastSunday = endOfWeek(subDays(today, 7), { weekStartsOn: 1 });
            setStartDate(format(lastMonday, 'yyyy-MM-dd'));
            setEndDate(format(lastSunday, 'yyyy-MM-dd'));
        } else if (type === 'month') {
            // Last month
            const lastMonth = subDays(startOfMonth(today), 1);
            setStartDate(format(startOfMonth(lastMonth), 'yyyy-MM-dd'));
            setEndDate(format(endOfMonth(lastMonth), 'yyyy-MM-dd'));
        }
        // 'custom' keeps the existing values for manual editing
    };

    const queryClient = useQueryClient();
    const params = { startDate, endDate };
    const { data, isLoading, isError } = useGetApiCollectionsDriverSettlement(params);
    const { data: usersData } = useGetApiUsers();

    const { mutate: recordSettlement, isPending } = usePostApiCollectionsDriverSettlement({
        mutation: {
            onSuccess: () => {
                toast.success('Settlement recorded');
                queryClient.invalidateQueries({ queryKey: getGetApiCollectionsDriverSettlementQueryKey(params) });
                setDialogOpen(false);
                setDriverId('');
                setAmount('');
                setNotes('');
            },
            onError: () => toast.error('Failed to record settlement'),
        },
    });

    const rows = data?.data ?? [];
    const drivers = (usersData?.data ?? []).filter((u) => u.role === 'driver');
    const driverOptions = drivers.length > 0 ? drivers : (usersData?.data ?? []);

    const columns: GridColDef<DriverSettlementRow>[] = [
        { field: 'driverName', headerName: 'Driver', flex: 1, minWidth: 160 },
        { field: 'periodCollected', headerName: 'Collected (period)', width: 150, type: 'number', valueFormatter: money },
        { field: 'periodCash', headerName: 'Cash portion', width: 130, type: 'number', valueFormatter: money },
        { field: 'periodSettled', headerName: 'Handed over', width: 130, type: 'number', valueFormatter: money },
        {
            field: 'balanceInHand', headerName: 'Balance in hand (all time)', width: 200, type: 'number',
            renderCell: (p) => (
                <Box sx={{ fontWeight: 700, color: Number(p.value) > 0 ? 'warning.main' : 'success.main' }}>
                    {money(p.value)}
                </Box>
            ),
        },
    ];

    const handleCsv = () => {
        exportToCsv(`driver-settlement-${startDate}`, rows.map((r) => ({
            driverName: r.driverName ?? '',
            periodCollected: r.periodCollected ?? 0,
            periodCash: r.periodCash ?? 0,
            periodSettled: r.periodSettled ?? 0,
            totalCollected: r.totalCollected ?? 0,
            totalSettled: r.totalSettled ?? 0,
            balanceInHand: r.balanceInHand ?? 0,
        })), [
            { key: 'driverName', label: 'Driver' },
            { key: 'periodCollected', label: 'Collected (period)' },
            { key: 'periodCash', label: 'Cash portion' },
            { key: 'periodSettled', label: 'Handed over (period)' },
            { key: 'totalCollected', label: 'Collected (all time)' },
            { key: 'totalSettled', label: 'Settled (all time)' },
            { key: 'balanceInHand', label: 'Balance in hand' },
        ]);
    };

    const handleSubmit = () => {
        if (!driverId || !amount || parseFloat(amount) <= 0) {
            toast.error('Select a driver and enter a valid amount');
            return;
        }
        recordSettlement({
            data: {
                driverId: Number(driverId),
                amountSettled: parseFloat(amount),
                settlementDate: endDate,
                notes: notes || undefined,
            },
        });
    };

    const totalInHand = rows.reduce((s, r) => s + (r.balanceInHand ?? 0), 0);

    return (
        <Box>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent='space-between' alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={1} sx={{ mb: 2 }}>
                <Stack direction='column' spacing={1.5} sx={{ width: { xs: '100%', sm: 'auto' } }}>
                    {/* Filter preset buttons */}
                    <Stack direction='row' spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                        {([
                            ['today', 'Today'],
                            ['week', 'Last week'],
                            ['month', 'Last month'],
                            ['custom', 'Custom'],
                        ] as const).map(([type, label]) => (
                            <Button
                                key={type}
                                size='small'
                                variant={filterType === type ? 'contained' : 'outlined'}
                                onClick={() => handleFilterChange(type)}
                                sx={{
                                    textTransform: 'none',
                                    fontWeight: filterType === type ? 700 : 500,
                                }}
                            >
                                {label}
                            </Button>
                        ))}
                    </Stack>

                    <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap' useFlexGap>
                        {filterType === 'custom' && (
                            <>
                                <TextField
                                    type='date' size='small' label='From' value={startDate}
                                    onChange={(e) => e.target.value && setStartDate(e.target.value)}
                                    InputLabelProps={{ shrink: true }}
                                />
                                <TextField
                                    type='date' size='small' label='To' value={endDate}
                                    onChange={(e) => e.target.value && setEndDate(e.target.value)}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </>
                        )}
                        <Chip label={`Cash with drivers: ${formatInr(totalInHand)}`} color={totalInHand > 0 ? 'warning' : 'success'} sx={{ fontWeight: 700 }} />
                    </Stack>
                </Stack>
                <Stack direction='row' spacing={1}>
                    <Button startIcon={<DownloadIcon />} onClick={handleCsv} variant='outlined' size='small'>CSV</Button>
                    <Button startIcon={<AddIcon />} onClick={() => setDialogOpen(true)} variant='contained' size='small'>
                        Record Handover
                    </Button>
                </Stack>
            </Stack>

            {isLoading && <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>}
            {isError && <Typography color='error' sx={{ p: 3 }}>Failed to load settlements.</Typography>}

            {!isLoading && !isError && (
                <Card sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                    <DataGrid
                        rows={rows}
                        columns={columns}
                        getRowId={(r) => r.driverId ?? 0}
                        initialState={{ pagination: { paginationModel: { pageSize: 15 } } }}
                        pageSizeOptions={[15, 30]}
                        disableRowSelectionOnClick
                        density='compact'
                        sx={{ border: 'none' }}
                        localeText={{ noRowsLabel: 'No driver collections in this period' }}
                    />
                </Card>
            )}

            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth='xs' fullWidth>
                <DialogTitle>Record Cash Handover</DialogTitle>
                <DialogContent>
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <TextField
                            select label='Driver' value={driverId} fullWidth
                            onChange={(e) => setDriverId(Number(e.target.value))}
                        >
                            {driverOptions.map((u) => (
                                <MenuItem key={u.id} value={u.id}>
                                    {[u.firstName, u.lastName].filter(Boolean).join(' ') || `User #${u.id}`}
                                </MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            label='Amount handed over (₹)' type='number' value={amount} fullWidth
                            onChange={(e) => setAmount(e.target.value)}
                            inputProps={{ min: 0.01, step: 0.01 }}
                        />
                        <TextField
                            label='Notes (optional)' value={notes} fullWidth multiline rows={2}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} variant='contained' disabled={isPending}>
                        {isPending ? 'Saving…' : 'Record'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

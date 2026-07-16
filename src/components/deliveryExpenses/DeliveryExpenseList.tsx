import { useState, useMemo } from 'react';
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Collapse,
    Divider,
    IconButton,
    InputAdornment,
    Snackbar,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import ReceiptIcon from '@mui/icons-material/Receipt';
import { useQueryClient } from '@tanstack/react-query';
import {
    useGetApiDeliveryExpenses,
    usePostApiDeliveryExpenses,
    usePutApiDeliveryExpensesId,
    useDeleteApiDeliveryExpensesId,
    getGetApiDeliveryExpensesQueryKey,
} from '../../api/generated/delivery-expenses/delivery-expenses';
import { useGetApiPoultryOrders } from '../../api/generated/poultry-orders/poultry-orders';
import DeliveryExpenseForm from './DeliveryExpenseForm';

const formatCurrency = (val: number | string | undefined) =>
    `₹${Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

export default function DeliveryExpenseList() {
    const queryClient = useQueryClient();
    const [searchQuery, setSearchQuery] = useState('');
    const [formOpen, setFormOpen] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState<any>(null);
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const { data: expensesRes, isLoading, isError } = useGetApiDeliveryExpenses();
    const { data: poultryOrdersRes } = useGetApiPoultryOrders();

    const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetApiDeliveryExpensesQueryKey() });

    const createMutation = usePostApiDeliveryExpenses({
        mutation: {
            onSuccess: () => { invalidate(); setFormOpen(false); setSuccessMsg('Expense recorded successfully!'); },
            onError: (e: any) => setErrorMsg(e?.response?.data?.message || 'Failed to record expense.'),
        },
    });

    const updateMutation = usePutApiDeliveryExpensesId({
        mutation: {
            onSuccess: () => { invalidate(); setFormOpen(false); setSelectedExpense(null); setSuccessMsg('Expense updated!'); },
            onError: (e: any) => setErrorMsg(e?.response?.data?.message || 'Failed to update expense.'),
        },
    });

    const deleteMutation = useDeleteApiDeliveryExpensesId({
        mutation: {
            onSuccess: () => { invalidate(); setSuccessMsg('Expense deleted.'); },
            onError: (e: any) => setErrorMsg(e?.response?.data?.message || 'Failed to delete expense.'),
        },
    });

    const expenses = expensesRes?.data || [];

    // Delivered poultry orders that don't already have an expense
    const expensedOrderIds = useMemo(() => new Set(expenses.map((e: any) => e.poultryOrderId)), [expenses]);
    const availablePoultryOrders = useMemo(
        () =>
            (poultryOrdersRes?.data || []).filter(
                (o: any) =>
                    (o.status === 'Delivered' || o.status === 'Completed') &&
                    !expensedOrderIds.has(o.id),
            ),
        [poultryOrdersRes?.data, expensedOrderIds],
    );

    const filtered = useMemo(() => {
        if (!searchQuery) {return expenses;}
        const q = searchQuery.toLowerCase();
        return expenses.filter((e: any) =>
            e.poultryOrderCode?.toLowerCase().includes(q) ||
            e.driverName?.toLowerCase().includes(q) ||
            e.registrationNumber?.toLowerCase().includes(q),
        );
    }, [expenses, searchQuery]);

    const totalExpenses = useMemo(() =>
        expenses.reduce((sum: number, e: any) => sum + parseFloat(e.totalExpense || 0), 0),
        [expenses],
    );
    const totalKm = useMemo(() =>
        expenses.reduce((sum: number, e: any) => sum + parseFloat(e.kmDifference || 0), 0),
        [expenses],
    );

    if (isLoading) {return <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>;}
    if (isError) {return <Alert severity='error'>Failed to load delivery expenses.</Alert>;}

    return (
        <Box sx={{ width: '100%' }}>
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 2, sm: 2 }, mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2.5 }, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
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
                            whiteSpace: 'nowrap',
                        }}
                    >
                        <Box component='span' sx={{ fontSize: '1.2em' }}>🧾</Box> Expenses
                    </Typography>
                    <Button
                        variant='contained'
                        startIcon={<AddIcon />}
                        onClick={() => { setSelectedExpense(null); setFormOpen(true); }}
                        disabled={availablePoultryOrders.length === 0}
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
                        Add Expense
                    </Button>
                </Box>
                <TextField
                    size='small'
                    placeholder='Search...'
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    sx={{
                        width: { xs: '100%', sm: 220 },
                        '& .MuiInputBase-root': { height: 32, fontSize: '0.875rem', bgcolor: 'action.hover', borderRadius: 2 },
                    }}
                    InputProps={{
                        startAdornment: <InputAdornment position='start'><SearchIcon sx={{ fontSize: { xs: 16, sm: 18 }, color: 'text.secondary' }} /></InputAdornment>,
                    }}
                />
            </Box>

            {/* Summary Banner */}
            <Box sx={{
                display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: '1fr 1fr 1fr' },
                gap: 1.5, mb: 3,
            }}>
                {[
                    { label: 'Total Records', value: expenses.length, color: 'info.main', bg: 'rgba(144,202,249,0.07)' },
                    { label: 'Total Expenses', value: formatCurrency(totalExpenses), color: 'error.main', bg: 'rgba(244,143,177,0.07)' },
                    { label: 'Total KM Covered', value: `${totalKm.toFixed(1)} km`, color: 'success.main', bg: 'rgba(165,214,167,0.07)' },
                ].map(item => (
                    <Box key={item.label} sx={{ bgcolor: item.bg, border: '1px solid', borderColor: 'divider', borderRadius: 2, px: 1.5, py: 1 }}>
                        <Typography variant='caption' sx={{ color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: 0.5, display: 'block', mb: 0.2 }}>
                            {item.label}
                        </Typography>
                        <Typography variant='subtitle1' fontWeight={800} sx={{ color: item.color, lineHeight: 1.2 }}>
                            {item.value}
                        </Typography>
                    </Box>
                ))}
            </Box>

            {/* Expense Cards */}
            {filtered.length === 0 ? (
                <Alert severity='info' sx={{ bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}>
                    {availablePoultryOrders.length === 0 && expenses.length === 0
                        ? 'No completed poultry orders found. Expenses can only be added after delivery is completed.'
                        : 'No expenses found.'}
                </Alert>
            ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {filtered.map((expense: any) => {
                        const isExpanded = expandedId === expense.id;
                        const km = parseFloat(expense.kmDifference || 0);
                        const total = parseFloat(expense.totalExpense || 0);

                        return (
                            <Box key={expense.id} sx={{
                                border: '1px solid', borderColor: 'divider',
                                borderRadius: 2.5,
                                bgcolor: 'background.paper',
                                overflow: 'hidden',
                            }}>
                                {/* Card Header */}
                                <Box
                                    onClick={() => setExpandedId(isExpanded ? null : expense.id)}
                                    sx={{ p: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                        <Box sx={{ width: 36, height: 36, borderRadius: '50%', bgcolor: 'rgba(99,102,241,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#818cf8' }}>
                                            <ReceiptIcon fontSize='small' />
                                        </Box>
                                        <Box>
                                            <Typography variant='body1' fontWeight={700} sx={{ color: 'text.primary' }}>
                                                {expense.poultryOrderCode}
                                            </Typography>
                                            <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                                                {expense.driverName || 'No driver'} · {expense.registrationNumber || 'No vehicle'} · {expense.expenseDate}
                                            </Typography>
                                        </Box>
                                    </Box>

                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <Box sx={{ textAlign: 'right' }}>
                                            <Typography variant='body2' fontWeight={700} sx={{ color: '#f48fb1' }}>
                                                {formatCurrency(total)}
                                            </Typography>
                                            <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                                                {km.toFixed(1)} km
                                            </Typography>
                                        </Box>
                                        <Tooltip title='Edit'>
                                            <IconButton size='small' onClick={(e) => { e.stopPropagation(); setSelectedExpense(expense); setFormOpen(true); }} sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}>
                                                <EditIcon fontSize='small' />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title='Delete'>
                                            <IconButton size='small' onClick={(e) => { e.stopPropagation(); if (window.confirm('Delete this expense?')) {deleteMutation.mutate({ id: expense.id });} }} sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }}>
                                                <DeleteIcon fontSize='small' />
                                            </IconButton>
                                        </Tooltip>
                                        <Box sx={{ width: 26, height: 26, borderRadius: 1.5, bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            {isExpanded ? <KeyboardArrowUpIcon fontSize='small' /> : <KeyboardArrowDownIcon fontSize='small' />}
                                        </Box>
                                    </Box>
                                </Box>

                                {/* Expanded Detail */}
                                <Collapse in={isExpanded}>
                                    <Divider sx={{ borderColor: 'divider' }} />
                                    <Box sx={{ p: 2.5 }}>
                                        {/* KM Row */}
                                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1.5, mb: 2 }}>
                                            {[
                                                { label: 'Start KM', value: `${parseFloat(expense.startKm).toFixed(1)} km` },
                                                { label: 'End KM', value: `${parseFloat(expense.endKm).toFixed(1)} km` },
                                                { label: 'KM Difference', value: `${km.toFixed(1)} km`, highlight: true },
                                            ].map(item => (
                                                <Box key={item.label} sx={{ bgcolor: 'action.hover', borderRadius: 1.5, p: 1.5, border: '1px solid', borderColor: 'divider' }}>
                                                    <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 600 }}>{item.label}</Typography>
                                                    <Typography variant='body1' fontWeight={700} sx={{ color: item.highlight ? '#a5d6a7' : 'white' }}>
                                                        {item.value}
                                                    </Typography>
                                                </Box>
                                            ))}
                                        </Box>

                                        {/* Expense Breakdown */}
                                        <Typography variant='caption' sx={{ color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700, letterSpacing: 0.5, mb: 1, display: 'block' }}>
                                            Expense Breakdown
                                        </Typography>
                                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, 1fr)' }, gap: 1 }}>
                                            {[
                                                { label: 'Tiffin', value: expense.tiffin },
                                                { label: 'Lunch', value: expense.lunch },
                                                { label: 'Dinner', value: expense.dinner },
                                                { label: 'Tea', value: expense.tea },
                                                { label: 'Fine', value: expense.fine },
                                                { label: 'Extra Charges', value: expense.extraCharges },
                                            ].map(item => (
                                                <Box key={item.label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 1.5, py: 1, bgcolor: 'action.hover', borderRadius: 1.5 }}>
                                                    <Typography variant='caption' sx={{ color: 'text.secondary' }}>{item.label}</Typography>
                                                    <Typography variant='body2' fontWeight={600} sx={{ color: parseFloat(item.value) > 0 ? 'white' : 'text.disabled' }}>
                                                        {formatCurrency(item.value)}
                                                    </Typography>
                                                </Box>
                                            ))}
                                        </Box>

                                        <Divider sx={{ my: 1.5, borderColor: 'divider' }} />
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 2 }}>
                                            <Typography variant='body2' sx={{ color: 'text.secondary' }}>Total Expense</Typography>
                                            <Typography variant='h6' fontWeight={800} sx={{ color: '#f48fb1' }}>
                                                {formatCurrency(total)}
                                            </Typography>
                                        </Box>

                                        {expense.notes && (
                                            <Box sx={{ mt: 1.5, p: 1.5, bgcolor: 'action.hover', borderRadius: 1.5, border: '1px solid', borderColor: 'divider' }}>
                                                <Typography variant='caption' sx={{ color: 'text.secondary' }}>Notes: </Typography>
                                                <Typography variant='body2' sx={{ color: 'text.primary' }}>{expense.notes}</Typography>
                                            </Box>
                                        )}
                                    </Box>
                                </Collapse>
                            </Box>
                        );
                    })}
                </Box>
            )}

            {/* Form Dialog */}
            {formOpen && (
                <DeliveryExpenseForm
                    open={formOpen}
                    expense={selectedExpense}
                    poultryOrders={selectedExpense ? [selectedExpense.poultryOrder, ...availablePoultryOrders].filter(Boolean) : availablePoultryOrders}
                    isSubmitting={createMutation.isPending || updateMutation.isPending}
                    onClose={() => { setFormOpen(false); setSelectedExpense(null); }}
                    onSubmit={(data: Record<string, unknown>) => {
                        if (selectedExpense?.id) {
                            updateMutation.mutate({ id: selectedExpense.id, data });
                        } else {
                            createMutation.mutate({ data });
                        }
                    }}
                />
            )}

            <Snackbar open={Boolean(successMsg)} autoHideDuration={3500} onClose={() => setSuccessMsg(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert severity='success' onClose={() => setSuccessMsg(null)}>{successMsg}</Alert>
            </Snackbar>
            <Snackbar open={Boolean(errorMsg)} autoHideDuration={5000} onClose={() => setErrorMsg(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert severity='error' onClose={() => setErrorMsg(null)}>{errorMsg}</Alert>
            </Snackbar>
        </Box>
    );
}

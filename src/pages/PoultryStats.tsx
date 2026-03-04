import { Box, Card, CardContent, CircularProgress, Typography } from '@mui/material';
import AssessmentIcon from '@mui/icons-material/Assessment';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ScaleIcon from '@mui/icons-material/Scale';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import PetsIcon from '@mui/icons-material/Pets';
import MoneyOffIcon from '@mui/icons-material/MoneyOff';

import { useGetApiPoultryStats } from '../api/generated/poultry-stats/poultry-stats';
import { useGetApiPoultryOrders } from '../api/generated/poultry-orders/poultry-orders';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { format } from 'date-fns';

export default function PoultryStats() {
    const { data: statsData, isLoading: isLoadingStats, isError } = useGetApiPoultryStats();
    const { data: ordersData, isLoading: isLoadingOrders } = useGetApiPoultryOrders();

    if (isLoadingStats) return <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>;
    if (isError || !statsData?.data) return <Typography color="error" sx={{ p: 5 }}>Failed to load poultry stats.</Typography>;

    const stats = statsData.data;
    const ordersArray = ordersData?.data || [];

    const marginPct = stats.differenceAmount && stats.totalBillingAmount
        ? ((stats.differenceAmount / stats.totalBillingAmount) * 100).toFixed(2)
        : '0.00';
    const expensePct = stats.totalExpenseAmount && stats.totalBillingAmount
        ? ((stats.totalExpenseAmount / stats.totalBillingAmount) * 100).toFixed(2)
        : '0.00';

    const kpiCards = [
        { title: 'Total Orders', value: stats.totalOrders?.toLocaleString(), icon: <AssessmentIcon fontSize="large" color="primary" /> },
        { title: 'Total Birds', value: stats.totalBirds?.toLocaleString(), icon: <PetsIcon fontSize="large" color="secondary" /> },
        { title: 'Total Net Weight (kg)', value: stats.totalWeight?.toLocaleString('en-IN', { minimumFractionDigits: 2 }), icon: <ScaleIcon fontSize="large" color="info" /> },
        { title: 'Avg Bird Weight (kg)', value: stats.averageBirdWeight?.toLocaleString('en-IN', { minimumFractionDigits: 2 }), icon: <TrendingUpIcon fontSize="large" color="success" /> },
        { title: 'Delivered Weight (kg)', value: stats.totalDeliveredWeight?.toLocaleString('en-IN', { minimumFractionDigits: 2 }), icon: <ScaleIcon fontSize="large" color="warning" /> },
        { title: 'Billing Amount (₹)', value: stats.totalBillingAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 }), icon: <AttachMoneyIcon fontSize="large" color="success" /> },
        { title: 'Total Expenses (₹)', value: `${stats.totalExpenseAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })} (${expensePct}%)`, icon: <MoneyOffIcon fontSize="large" color="error" /> },
        { title: 'Net Margin/Diff (₹)', value: `${stats.differenceAmount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })} (${marginPct}%)`, icon: <AttachMoneyIcon fontSize="large" sx={{ color: stats.differenceAmount && stats.differenceAmount > 0 ? 'success.main' : 'error.main' }} /> },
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
        { field: 'difference', headerName: 'Gross Diff (₹)', width: 130, type: 'number', valueFormatter: (val) => val ? `₹${Number(val).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-' },
        {
            field: 'totalExpense', headerName: 'Expense (₹)', width: 130, type: 'number', renderCell: (params) => {
                const exp = Number(params.value || 0);
                const billAmt = Number(params.row.billingAmount || 0);
                const pct = billAmt ? ((exp / billAmt) * 100).toFixed(1) : '0.0';
                return <Box>₹{exp.toFixed(2)} <span style={{ opacity: 0.6, fontSize: '0.8em' }}>({pct}%)</span></Box>;
            }
        },
        {
            field: 'netMargin', headerName: 'Net Margin (₹)', width: 150, type: 'number', renderCell: (params) => {
                const margin = Number(params.value || 0);
                const billAmt = Number(params.row.billingAmount || 0);
                const pct = billAmt ? ((margin / billAmt) * 100).toFixed(1) : '0.0';
                const color = margin > 0 ? 'success.main' : margin < 0 ? 'error.main' : 'inherit';
                return <Box sx={{ color, fontWeight: 600 }}>₹{margin.toLocaleString('en-IN', { minimumFractionDigits: 2 })} <span style={{ opacity: 0.7, fontSize: '0.8em', fontWeight: 400 }}>({pct}%)</span></Box>;
            }
        },
    ];

    return (
        <Box sx={{ p: { xs: 2, md: 4 } }}>
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold' }}>Poultry Stats Overview</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' }, gap: 3 }}>
                {kpiCards.map((card, idx) => (
                    <Box key={idx}>
                        <Card sx={{
                            borderRadius: 3,
                            boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
                            bgcolor: 'background.paper',
                            transition: 'transform 0.2s',
                            '&:hover': { transform: 'translateY(-4px)' },
                            height: '100%'
                        }}>
                            <CardContent sx={{ display: 'flex', alignItems: 'center', p: 3 }}>
                                <Box sx={{ mr: 3, p: 1.5, borderRadius: '50%', bgcolor: 'action.hover' }}>
                                    {card.icon}
                                </Box>
                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1, mb: 0.5, fontWeight: 700 }}>
                                        {card.title}
                                    </Typography>
                                    <Typography variant="h5" sx={{ fontWeight: 800 }}>
                                        {card.value}
                                    </Typography>
                                </Box>
                            </CardContent>
                        </Card>
                    </Box>
                ))}
            </Box>

            {/* ── Per-Order Stats ── */}
            <Typography variant="h5" sx={{ mt: 6, mb: 3, fontWeight: 'bold' }}>Per-Order Breakdown</Typography>
            <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.4)', bgcolor: 'background.paper', overflow: 'hidden' }}>
                <DataGrid
                    rows={ordersArray}
                    columns={columns}
                    loading={isLoadingOrders}
                    initialState={{ pagination: { paginationModel: { pageSize: 15 } } }}
                    pageSizeOptions={[15, 30, 50]}
                    disableRowSelectionOnClick
                    density="comfortable"
                    sx={{
                        border: 'none',
                        '& .MuiDataGrid-cell': { fontSize: '0.85rem' },
                        '& .MuiDataGrid-columnHeaders': { bgcolor: 'rgba(255,255,255,0.02)', fontWeight: 800 },
                    }}
                />
            </Card>
        </Box>
    );
}

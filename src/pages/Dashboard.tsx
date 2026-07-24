import { useState } from 'react';
import {
    Alert,
    Box,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Divider,
    Stack,
    Typography,
} from '@mui/material';
import { AppDatePicker } from '../components/common/AppDatePickers';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import StorefrontIcon from '@mui/icons-material/Storefront';
import PaymentsIcon from '@mui/icons-material/Payments';
import MoneyOffIcon from '@mui/icons-material/MoneyOff';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { useNavigate } from 'react-router-dom';

import { useGetApiDashboardSummary } from '../api/generated/dashboard/dashboard';
import { useShopOrderEstimation } from '../api/custom/orderEstimationApi';
import OrderEstimation from '../components/orders/OrderEstimation';

const inr = (n: number | undefined) =>
    `₹${(n ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

const todayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function Dashboard() {
    const [date, setDate] = useState(todayStr());
    const navigate = useNavigate();

    const { data, isLoading, isError } = useGetApiDashboardSummary({ date });
    const estimationQuery = useShopOrderEstimation();

    const summary = data?.data;

    const kpiCards = summary ? [
        {
            title: 'Purchases',
            value: inr(summary.purchases?.amount ?? summary.purchases?.tentativeAmount),
            subtitle: `${summary.purchases?.orders ?? 0} orders · ${(summary.purchases?.birds ?? 0).toLocaleString()} birds · ${(summary.purchases?.weight ?? 0).toLocaleString('en-IN')} kg`,
            icon: <ShoppingCartIcon fontSize='medium' color='info' />,
            onClick: () => navigate('/poultryorders'),
        },
        {
            title: 'Sales',
            value: inr(summary.sales?.amount),
            subtitle: `${summary.sales?.orders ?? 0} orders · ${(summary.sales?.birds ?? 0).toLocaleString()} birds`,
            icon: <StorefrontIcon fontSize='medium' color='success' />,
            onClick: () => navigate('/shoporders'),
        },
        {
            title: 'Collected',
            value: inr(summary.collections?.total),
            subtitle: `${(summary.collections?.byMode ?? []).reduce((s, m) => s + (m.count ?? 0), 0)} payments`,
            icon: <PaymentsIcon fontSize='medium' color='primary' />,
            onClick: () => navigate('/collections'),
        },
        {
            title: 'Expenses',
            value: inr(summary.expenses?.total),
            subtitle: 'Driver food & travel',
            icon: <MoneyOffIcon fontSize='medium' color='error' />,
            onClick: () => navigate('/delivery-expenses'),
        },
        {
            title: 'Total Outstanding',
            value: inr(summary.outstanding?.totalOutstanding),
            subtitle: 'All shops, all time',
            icon: <AccountBalanceWalletIcon fontSize='medium' color='warning' />,
            onClick: () => navigate('/collections'),
        },
    ] : [];

    const expiringDocs = summary?.expiringDocuments ?? [];
    const expiredDocs = expiringDocs.filter((d) => (d.daysLeft ?? 0) < 0);
    const soonDocs = expiringDocs.filter((d) => (d.daysLeft ?? 0) >= 0);
    const byMode = summary?.collections?.byMode ?? [];

    return (
        <Box sx={{ p: { xs: 2, md: 4 } }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent='space-between' alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2} sx={{ mb: 3 }}>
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
                    <Box component='span' sx={{ fontSize: '1.2em' }}>📊</Box> Dashboard
                </Typography>
                <AppDatePicker
                    size='small'
                    label='Day'
                    value={date}
                    onChange={(value) => value && setDate(value)}
                    sx={{ width: 180 }}
                />
            </Stack>

            {isLoading && (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>
            )}
            {isError && (
                <Typography color='error' sx={{ p: 5 }}>Failed to load dashboard.</Typography>
            )}

            {summary && (
                <>
                    {expiringDocs.length > 0 && (
                        <Alert
                            severity={expiredDocs.length > 0 ? 'error' : 'warning'}
                            icon={<WarningAmberIcon />}
                            sx={{ mb: 3, cursor: 'pointer' }}
                            onClick={() => navigate('/vehicles')}
                        >
                            <strong>
                                {expiredDocs.length > 0 && `${expiredDocs.length} vehicle document${expiredDocs.length > 1 ? 's' : ''} expired`}
                                {expiredDocs.length > 0 && soonDocs.length > 0 && ' · '}
                                {soonDocs.length > 0 && `${soonDocs.length} expiring within 30 days`}
                            </strong>
                            {' — '}
                            {expiringDocs.slice(0, 3).map((d) => `${d.registrationNumber} ${d.docType} (${d.dueDate})`).join(', ')}
                            {expiringDocs.length > 3 && ` +${expiringDocs.length - 3} more`}
                        </Alert>
                    )}

                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(5, 1fr)' }, gap: 2 }}>
                        {kpiCards.map((card) => (
                            <Card
                                key={card.title}
                                onClick={card.onClick}
                                sx={{
                                    borderRadius: 2,
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                    bgcolor: 'background.paper',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' },
                                    height: '100%',
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    cursor: 'pointer',
                                }}
                            >
                                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                                    <Stack direction='row' alignItems='center' spacing={1.5}>
                                        <Box sx={{ p: 1, borderRadius: '50%', bgcolor: 'action.hover', display: 'flex' }}>
                                            {card.icon}
                                        </Box>
                                        <Box sx={{ minWidth: 0 }}>
                                            <Typography variant='caption' color='text.secondary' sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, display: 'block' }}>
                                                {card.title}
                                            </Typography>
                                            <Typography variant='h6' sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                                                {card.value}
                                            </Typography>
                                            <Typography variant='caption' color='text.secondary' noWrap sx={{ display: 'block' }}>
                                                {card.subtitle}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </Card>
                        ))}
                    </Box>

                    <Box sx={{ mt: 3 }}>
                        <OrderEstimation
                            data={estimationQuery.data?.data}
                            isLoading={estimationQuery.isLoading}
                            error={estimationQuery.error}
                        />
                    </Box>

                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, mt: 3 }}>
                        <Card sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                            <CardContent>
                                <Typography variant='subtitle1' sx={{ fontWeight: 700, mb: 1 }}>
                                    Collections by Payment Mode
                                </Typography>
                                <Divider sx={{ mb: 2 }} />
                                {byMode.length === 0 ? (
                                    <Typography variant='body2' color='text.secondary'>No collections recorded on this day.</Typography>
                                ) : (
                                    <Stack spacing={1}>
                                        {byMode.map((m) => (
                                            <Stack key={m.paymentMode} direction='row' justifyContent='space-between' alignItems='center'>
                                                <Chip label={m.paymentMode} size='small' variant='outlined' />
                                                <Typography variant='body2' color='text.secondary'>{m.count} payment{(m.count ?? 0) > 1 ? 's' : ''}</Typography>
                                                <Typography variant='body2' sx={{ fontWeight: 700 }}>{inr(m.amount)}</Typography>
                                            </Stack>
                                        ))}
                                    </Stack>
                                )}
                            </CardContent>
                        </Card>

                        <Card sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                            <CardContent>
                                <Typography variant='subtitle1' sx={{ fontWeight: 700, mb: 1 }}>
                                    Money Position
                                </Typography>
                                <Divider sx={{ mb: 2 }} />
                                <Stack spacing={1}>
                                    <Stack direction='row' justifyContent='space-between'>
                                        <Typography variant='body2' color='text.secondary'>Total billed (all time)</Typography>
                                        <Typography variant='body2' sx={{ fontWeight: 600 }}>{inr(summary.outstanding?.totalBilled)}</Typography>
                                    </Stack>
                                    <Stack direction='row' justifyContent='space-between'>
                                        <Typography variant='body2' color='text.secondary'>Opening balances</Typography>
                                        <Typography variant='body2' sx={{ fontWeight: 600 }}>{inr(summary.outstanding?.totalOpening)}</Typography>
                                    </Stack>
                                    <Stack direction='row' justifyContent='space-between'>
                                        <Typography variant='body2' color='text.secondary'>Total collected (all time)</Typography>
                                        <Typography variant='body2' sx={{ fontWeight: 600, color: 'success.main' }}>{inr(summary.outstanding?.totalCollected)}</Typography>
                                    </Stack>
                                    <Divider />
                                    <Stack direction='row' justifyContent='space-between'>
                                        <Typography variant='body2' sx={{ fontWeight: 700 }}>Outstanding with shops</Typography>
                                        <Typography variant='body2' sx={{ fontWeight: 800, color: (summary.outstanding?.totalOutstanding ?? 0) > 0 ? 'warning.main' : 'success.main' }}>
                                            {inr(summary.outstanding?.totalOutstanding)}
                                        </Typography>
                                    </Stack>
                                </Stack>
                            </CardContent>
                        </Card>
                    </Box>
                </>
            )}
        </Box>
    );
}

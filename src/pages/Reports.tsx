import { type FC, useState } from 'react';
import {
    Box,
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    Button,
    CircularProgress,
    Alert,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Chip,
} from '@mui/material';
import {
    useGetApiReportsDemandVsSupply,
    useGetApiReportsDeliveryPerformance,
    useGetApiReportsShopFulfillment,
    useGetApiReportsFarmProduction,
} from '../api/generated/reports/reports';
import AssessmentIcon from '@mui/icons-material/Assessment';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import StoreIcon from '@mui/icons-material/Store';
import AgricultureIcon from '@mui/icons-material/Agriculture';

const Reports: FC = () => {
    const [activeReport, setActiveReport] = useState<string | null>(null);

    const demandVsSupply = useGetApiReportsDemandVsSupply(undefined, {
        query: { enabled: activeReport === 'demand-vs-supply' }
    });
    const deliveryPerformance = useGetApiReportsDeliveryPerformance(undefined, {
        query: { enabled: activeReport === 'delivery-performance' }
    });
    const shopFulfillment = useGetApiReportsShopFulfillment(undefined, {
        query: { enabled: activeReport === 'shop-fulfillment' }
    });
    const farmProduction = useGetApiReportsFarmProduction(undefined, {
        query: { enabled: activeReport === 'farm-production' }
    });

    const reportConfigs = [
        {
            id: 'demand-vs-supply',
            title: 'Demand vs Supply',
            description: 'Analyze total shop demand against total farm supply',
            icon: <AssessmentIcon color="primary" sx={{ fontSize: 40 }} />,
            query: demandVsSupply
        },
        {
            id: 'delivery-performance',
            title: 'Delivery Performance',
            description: 'Analyze completion rates and sinkage percentages',
            icon: <LocalShippingIcon color="secondary" sx={{ fontSize: 40 }} />,
            query: deliveryPerformance
        },
        {
            id: 'shop-fulfillment',
            title: 'Shop Fulfillment',
            description: 'Track fulfillment rates by shop',
            icon: <StoreIcon color="success" sx={{ fontSize: 40 }} />,
            query: shopFulfillment
        },
        {
            id: 'farm-production',
            title: 'Farm Production',
            description: 'Track supply performance and sinkage by farm',
            icon: <AgricultureIcon color="warning" sx={{ fontSize: 40 }} />,
            query: farmProduction
        }
    ];

    const renderReportData = () => {
        const config = reportConfigs.find(c => c.id === activeReport);
        if (!config) return null;

        const { data, isLoading, isError, error } = config.query;

        if (isLoading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
        if (isError) return <Alert severity="error" sx={{ mt: 4 }}>Error: {(error as any)?.message || 'Failed to load report'}</Alert>;
        if (!data?.data) return <Typography sx={{ mt: 4 }}>No data available for this report.</Typography>;

        const reportData = data.data as any;

        return (
            <Box sx={{ mt: 6 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Typography variant="h5" sx={{ fontWeight: 600 }}>{config.title}</Typography>
                    <Typography variant="caption" color="text.secondary">
                        Generated at: {new Date(reportData.timestamp).toLocaleString()}
                    </Typography>
                </Box>

                {activeReport === 'demand-vs-supply' && (
                    <Grid container spacing={3}>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Card variant="outlined" sx={{ bgcolor: 'info.light', color: 'info.contrastText' }}>
                                <CardContent>
                                    <Typography variant="overline">Total Supply</Typography>
                                    <Typography variant="h4">{reportData.supply?.totalPlannedWeight?.toFixed(2)} kg</Typography>
                                    <Typography variant="body2">{reportData.supply?.totalPlannedBirds} birds</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Card variant="outlined" sx={{ bgcolor: 'secondary.light', color: 'secondary.contrastText' }}>
                                <CardContent>
                                    <Typography variant="overline">Total Demand</Typography>
                                    <Typography variant="h4">{reportData.demand?.totalPlannedWeight?.toFixed(2)} kg</Typography>
                                    <Typography variant="body2">{reportData.demand?.totalPlannedBirds} birds</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Card variant="outlined" sx={{ bgcolor: reportData.gap?.weightGap < 0 ? 'error.light' : 'success.light', color: 'white' }}>
                                <CardContent>
                                    <Typography variant="overline">Weight Gap</Typography>
                                    <Typography variant="h4">{reportData.gap?.weightGap?.toFixed(2)} kg</Typography>
                                    <Typography variant="body2">{reportData.gap?.birdGap} birds gap</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                )}

                {activeReport === 'delivery-performance' && (
                    <Box>
                        <Grid container spacing={2} sx={{ mb: 4 }}>
                            {[
                                { label: 'Total Deliveries', value: reportData.metrics?.totalDeliveries },
                                { label: 'Completion Rate', value: `${reportData.metrics?.completionRate?.toFixed(1)}%` },
                                { label: 'Avg Sinkage', value: `${reportData.metrics?.averageSinkagePercent?.toFixed(2)}%` },
                                { label: 'Sinkage Loss', value: `₹${reportData.metrics?.totalSinkageAmount?.toLocaleString()}` }
                            ].map((m, i) => (
                                <Grid size={{ xs: 6, md: 3 }} key={i}>
                                    <Card variant="outlined">
                                        <CardContent sx={{ textAlign: 'center' }}>
                                            <Typography variant="caption" color="text.secondary">{m.label}</Typography>
                                            <Typography variant="h6">{m.value}</Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    </Box>
                )}

                {(activeReport === 'shop-fulfillment' || activeReport === 'farm-production') && (
                    <Card variant="outlined">
                        <Table>
                            <TableHead sx={{ bgcolor: 'action.hover' }}>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 600 }}>{activeReport === 'shop-fulfillment' ? 'Shop Name' : 'Farm Name'}</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 600 }}>Total Orders</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 600 }}>Planned Weight</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 600 }}>Delivered Weight</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 600 }}>{activeReport === 'shop-fulfillment' ? 'Fulfillment %' : 'Sinkage %'}</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {activeReport === 'shop-fulfillment' ?
                                    reportData.shops?.map((row: any) => (
                                        <TableRow key={row.shopId} hover>
                                            <TableCell>{row.shopName}</TableCell>
                                            <TableCell align="right">{row.totalOrders}</TableCell>
                                            <TableCell align="right">{row.totalPlannedWeight?.toFixed(1)}</TableCell>
                                            <TableCell align="right">{row.totalDeliveredWeight?.toFixed(1)}</TableCell>
                                            <TableCell align="right">
                                                <Chip label={`${row.fulfillmentRate?.toFixed(1)}%`} size="small" color={row.fulfillmentRate >= 90 ? 'success' : 'warning'} />
                                            </TableCell>
                                        </TableRow>
                                    )) :
                                    reportData.farms?.map((row: any) => (
                                        <TableRow key={row.farmId} hover>
                                            <TableCell>{row.farmName}</TableCell>
                                            <TableCell align="right">{row.totalOrders}</TableCell>
                                            <TableCell align="right">{row.totalPlannedWeight?.toFixed(1)}</TableCell>
                                            <TableCell align="right">{row.totalDeliveredWeight?.toFixed(1)}</TableCell>
                                            <TableCell align="right">
                                                <Chip label={`${row.averageSinkagePercent?.toFixed(2)}%`} size="small" color={row.averageSinkagePercent <= 3 ? 'success' : 'error'} />
                                            </TableCell>
                                        </TableRow>
                                    ))
                                }
                            </TableBody>
                        </Table>
                    </Card>
                )}
            </Box>
        );
    };

    return (
        <Container maxWidth="xl">
            <Typography variant="h4" component="h1" gutterBottom sx={{ my: 3 }}>
                Reports & Analytics
            </Typography>

            <Grid container spacing={3}>
                {reportConfigs.map((config) => (
                    <Grid size={{ xs: 12, sm: 6, md: 3 }} key={config.id}>
                        <Card
                            sx={{
                                height: '100%',
                                cursor: 'pointer',
                                border: activeReport === config.id ? '2px solid primary.main' : 'none',
                                transition: 'transform 0.2s',
                                '&:hover': { transform: 'scale(1.02)' }
                            }}
                            onClick={() => setActiveReport(config.id)}
                        >
                            <CardContent sx={{ textAlign: 'center' }}>
                                {config.icon}
                                <Typography variant="h6" sx={{ mt: 2 }}>{config.title}</Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                    {config.description}
                                </Typography>
                                <Button
                                    variant={activeReport === config.id ? "contained" : "outlined"}
                                    fullWidth
                                    sx={{ mt: 2 }}
                                >
                                    View Report
                                </Button>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {renderReportData()}
        </Container>
    );
};

export default Reports;

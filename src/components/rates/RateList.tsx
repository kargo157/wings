import { useState, useMemo } from 'react';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';
import {
    Box,
    Button,
    IconButton,
    Tooltip,
    CircularProgress,
    Alert,
    Card,
    CardContent,
    Stack,
    Typography,
    Divider,
    useMediaQuery,
    useTheme,
    TextField,
    InputAdornment,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { useGetApiRates, getGetApiRatesQueryKey } from '../../api/generated/rates/rates';
import type { Rate } from '../../api/generated/models';
import AddRate from './AddRate';
import EditRate from './EditRate';
import DeleteRate from './DeleteRate';

export default function RateList(): React.ReactElement {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const queryClient = useQueryClient();
    const { data: apiResponse, isLoading, error } = useGetApiRates();
    const rates = apiResponse?.data || [];
    const [openAdd, setOpenAdd] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [selectedRate, setSelectedRate] = useState<Rate | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const handleSuccess = () => {
        queryClient.invalidateQueries({ queryKey: getGetApiRatesQueryKey() });
        setOpenAdd(false);
        setOpenEdit(false);
        setOpenDelete(false);
        setSelectedRate(null);
    };

    const rows = useMemo(() => {
        if (!searchQuery) {return rates;}
        const q = searchQuery.toLowerCase();
        return rates.filter((r) =>
            (r.date ? format(new Date(r.date), 'yyyy-MM-dd').toLowerCase().includes(q) : false) ||
            r.rateDetails?.some((d) => d.henType?.name?.toLowerCase().includes(q)) ||
            r.rateDetails?.some((d) => {
                const det = d as Record<string, unknown>;
                return (
                    det.vencob?.toString().includes(q) ||
                    det.ctbta?.toString().includes(q) ||
                    det.cpwa?.toString().includes(q)
                );
            }),
        );
    }, [rates, searchQuery]);

    // Collect available rate keys from rateDetails (vencob/ctbta/cpwa now live per detail)
    const availableRates = useMemo(() => {
        const rateNames = new Set<string>();
        rates.forEach((rate) => {
            rate.rateDetails?.forEach((detail) => {
                if ((detail as Record<string, unknown>).vencob != null) rateNames.add('vencob');
                if ((detail as Record<string, unknown>).ctbta != null) rateNames.add('ctbta');
                if ((detail as Record<string, unknown>).cpwa != null) rateNames.add('cpwa');
            });
        });
        return Array.from(rateNames).sort();
    }, [rates]);

    const uniqueHenTypes = useMemo(() => {
        const henTypeSet = new Set<string>();
        rates.forEach((rate) => {
            rate.rateDetails?.forEach((detail) => {
                if (detail.henType?.name) {
                    henTypeSet.add(detail.henType.name);
                }
            });
        });
        return Array.from(henTypeSet).sort();
    }, [rates]);

    const columns: GridColDef[] = useMemo(() => {
        const baseColumns: GridColDef[] = [
            {
                field: 'date',
                headerName: 'Date',
                width: 120,
                renderCell: (params: GridRenderCellParams<Rate>) =>
                    params.value ? format(new Date(params.value), 'yyyy-MM-dd') : '-',
            },
        ];

        // Rate columns (vencob/ctbta/cpwa) — sourced from the first detail that has them
        const rateColumns = availableRates.map((rateName) => ({
            field: rateName,
            headerName: rateName.toUpperCase(),
            width: 100,
            renderCell: (params: GridRenderCellParams<Rate>) => {
                const detail = params.row.rateDetails?.find(
                    (d) => (d as Record<string, unknown>)[rateName] != null
                );
                const value = detail ? (detail as Record<string, unknown>)[rateName] : null;
                return value != null ? `₹${Number(value).toFixed(2)}` : '-';
            },
        }));

        const henTypeColumns = uniqueHenTypes.map((henType) => ({
            field: `henType_${henType}`,
            headerName: henType,
            width: 140,
            sortable: false,
            renderCell: (params: GridRenderCellParams<Rate>) => {
                const detail = params.row.rateDetails?.find((d: NonNullable<Rate['rateDetails']>[number]) => d.henType?.name === henType);
                if (!detail) {return '-';}
                return (
                    <Stack spacing={0.2} sx={{ py: 0.3 }}>
                        <Typography variant='caption' sx={{ fontWeight: 600 }}>
                            ₹{Number(detail.tentativeRate).toFixed(2)}
                        </Typography>
                        <Typography variant='caption' sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
                            {Number(detail.avgWeightPerHen).toFixed(2)} kg
                        </Typography>
                    </Stack>
                );
            },
        }));

        return [
            ...baseColumns,
            ...rateColumns,
            ...henTypeColumns,
            {
                field: 'actions',
                headerName: 'Actions',
                width: 120,
                sortable: false,
                filterable: false,
                renderCell: (params: GridRenderCellParams<Rate>) => (
                    <Box>
                        <Tooltip title='Edit'>
                            <IconButton
                                size='small'
                                onClick={() => {
                                    setSelectedRate(params.row);
                                    setOpenEdit(true);
                                }}
                                color='primary'
                            >
                                <EditIcon />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title='Delete'>
                            <IconButton
                                size='small'
                                onClick={() => {
                                    setSelectedRate(params.row);
                                    setOpenDelete(true);
                                }}
                                color='error'
                            >
                                <DeleteIcon />
                            </IconButton>
                        </Tooltip>
                    </Box>
                ),
            },
        ];
    }, [uniqueHenTypes, availableRates]);

    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Alert severity='error' sx={{ mb: 2 }}>
                Error loading rates
            </Alert>
        );
    }

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', sm: 'center' },
                flexDirection: { xs: 'column', sm: 'row' },
                gap: { xs: 2, sm: 2 },
                mb: 2,
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, flexWrap: 'wrap' }}>
                    <Typography variant='h5' fontWeight={800} sx={{ color: 'text.primary', letterSpacing: -0.5, whiteSpace: 'nowrap', fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                        💰 Rates
                    </Typography>
                    <Button
                        variant='contained'
                        startIcon={<AddIcon />}
                        onClick={() => setOpenAdd(true)}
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
                        Add Rate
                    </Button>
                </Box>
                <TextField
                    size='small'
                    placeholder='Search...'
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    sx={{
                        width: { xs: '100%', sm: 200 },
                        '& .MuiInputBase-root': {
                            height: 32,
                            fontSize: '0.875rem',
                            bgcolor: 'action.hover',
                            borderRadius: 2,
                        },
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position='start'>
                                <SearchIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                            </InputAdornment>
                        ),
                    }}
                />
            </Box>

            {isMobile ? (
                <Stack spacing={1.2}>
                    {rows.map((rate) => (
                        <Card key={rate.id} variant='outlined'>
                            <CardContent sx={{ pb: '12px !important' }}>
                                <Stack spacing={1}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                                            {format(new Date(rate.date || new Date()), 'dd MMM yyyy')}
                                        </Typography>
                                    </Box>
                                    <Typography variant='caption' color='text.secondary'>
                                        {availableRates.map((rateKey) => {
                                            const detail = rate.rateDetails?.find(
                                                (d) => (d as Record<string, unknown>)[rateKey] != null
                                            );
                                            const value = detail ? (detail as Record<string, unknown>)[rateKey] : null;
                                            return value != null ? `${rateKey.toUpperCase()}: ₹${Number(value).toFixed(2)}` : null;
                                        }).filter(Boolean).join(' • ')}
                                    </Typography>
                                    <Divider />
                                    <Typography variant='caption' color='text.secondary'>
                                        Hen Types: {rate.rateDetails?.length || 0}
                                    </Typography>
                                    {rate.rateDetails && rate.rateDetails.length > 0 && (
                                        <Box sx={{ pt: 1 }}>
                                            <Typography variant='caption' sx={{ fontWeight: 600 }}>Details:</Typography>
                                            {rate.rateDetails.map((detail) => (
                                                <Typography key={detail.id} variant='caption' display='block'>
                                                    {detail.henType?.name}: ₹{Number(detail.tentativeRate).toFixed(2)} ({Number(detail.avgWeightPerHen).toFixed(2)} kg)
                                                </Typography>
                                            ))}
                                        </Box>
                                    )}
                                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5, pt: 1 }}>
                                        <Tooltip title='Edit'>
                                            <IconButton
                                                size='small'
                                                onClick={() => {
                                                    setSelectedRate(rate);
                                                    setOpenEdit(true);
                                                }}
                                                color='primary'
                                            >
                                                <EditIcon />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title='Delete'>
                                            <IconButton
                                                size='small'
                                                onClick={() => {
                                                    setSelectedRate(rate);
                                                    setOpenDelete(true);
                                                }}
                                                color='error'
                                            >
                                                <DeleteIcon />
                                            </IconButton>
                                        </Tooltip>
                                    </Box>
                                </Stack>
                            </CardContent>
                        </Card>
                    ))}
                </Stack>
            ) : (
                <DataGrid
                    rows={rows}
                    columns={columns}
                    getRowId={(row) => row.id}
                    getRowHeight={() => 'auto'}
                    initialState={{
                        pagination: {
                            paginationModel: { page: 0, pageSize: 10 },
                        },
                    }}
                    pageSizeOptions={[5, 10]}
                    autoHeight
                />
            )}

            <AddRate
                open={openAdd}
                onClose={() => setOpenAdd(false)}
                onSuccess={handleSuccess}
            />

            {selectedRate && (
                <>
                    <EditRate
                        open={openEdit}
                        onClose={() => {
                            setOpenEdit(false);
                            setSelectedRate(null);
                        }}
                        onSuccess={handleSuccess}
                        rate={selectedRate}
                    />
                    <DeleteRate
                        open={openDelete}
                        onClose={() => {
                            setOpenDelete(false);
                            setSelectedRate(null);
                        }}
                        onSuccess={handleSuccess}
                        rate={selectedRate}
                    />
                </>
            )}
        </Box>
    );
}

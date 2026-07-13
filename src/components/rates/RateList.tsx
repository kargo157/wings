import { useState, useMemo } from 'react';
import {
    DataGrid,
    type GridColDef,
    type GridColumnGroupingModel,
    type GridRenderCellParams,
} from '@mui/x-data-grid';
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
import type { Rate, RateDetail } from '../../api/generated/models';
import AddRate from './AddRate';
import EditRate from './EditRate';
import DeleteRate from './DeleteRate';

// Hen type group shown as a first-level header spanning its rate-name columns
interface HenTypeGroup {
    henTypeId: number;
    name: string;
    rateNames: string[];
}

const getDetailValue = (detail: RateDetail | undefined, rateName: string): number | null => {
    const values = (detail?.values || {}) as Record<string, number | null>;
    const match = Object.keys(values).find((k) => k.toLowerCase() === rateName.toLowerCase());
    return match !== undefined && values[match] !== null ? Number(values[match]) : null;
};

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
        if (!searchQuery) { return rates; }
        const q = searchQuery.toLowerCase();
        return rates.filter((r) =>
            (r.date ? format(new Date(r.date), 'yyyy-MM-dd').toLowerCase().includes(q) : false) ||
            r.rateDetails?.some((d) => d.henType?.name?.toLowerCase().includes(q)) ||
            r.rateDetails?.some((d) =>
                Object.values(d.values || {}).some((v) => v !== null && v !== undefined && String(v).includes(q)),
            ),
        );
    }, [rates, searchQuery]);

    // First level: hen types; second level: each hen type's rate names
    const henTypeGroups = useMemo((): HenTypeGroup[] => {
        const groups = new Map<number, HenTypeGroup>();
        rates.forEach((rate) => {
            rate.rateDetails?.forEach((detail) => {
                if (!detail.henTypeId || !detail.henType?.name) { return; }
                const existing = groups.get(detail.henTypeId);
                const configured = Array.isArray(detail.henType.rates) ? detail.henType.rates : [];
                const valueKeys = Object.keys(detail.values || {});
                if (!existing) {
                    const rateNames = [...configured];
                    valueKeys.forEach((k) => {
                        if (!rateNames.some((n) => n.toLowerCase() === k.toLowerCase())) {
                            rateNames.push(k);
                        }
                    });
                    groups.set(detail.henTypeId, {
                        henTypeId: detail.henTypeId,
                        name: detail.henType.name,
                        rateNames,
                    });
                } else {
                    valueKeys.forEach((k) => {
                        if (!existing.rateNames.some((n) => n.toLowerCase() === k.toLowerCase())) {
                            existing.rateNames.push(k);
                        }
                    });
                }
            });
        });
        return Array.from(groups.values()).sort((a, b) => a.henTypeId - b.henTypeId);
    }, [rates]);

    const columns: GridColDef[] = useMemo(() => {
        const valueColumns: GridColDef[] = henTypeGroups.flatMap((group) =>
            group.rateNames.map((rateName): GridColDef => ({
                field: `ht_${group.henTypeId}_${rateName}`,
                headerName: rateName,
                width: 110,
                sortable: false,
                renderCell: (params: GridRenderCellParams<Rate>) => {
                    const detail = params.row.rateDetails?.find((d) => d.henTypeId === group.henTypeId);
                    const value = getDetailValue(detail, rateName);
                    return value !== null ? `₹${value.toFixed(2)}` : '-';
                },
            })),
        );

        return [
            {
                field: 'date',
                headerName: 'Date',
                width: 120,
                renderCell: (params: GridRenderCellParams<Rate>) =>
                    params.value ? format(new Date(params.value), 'yyyy-MM-dd') : '-',
            },
            ...valueColumns,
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
    }, [henTypeGroups]);

    // Hen type name spans its rate-name columns as a grouped header
    const columnGroupingModel: GridColumnGroupingModel = useMemo(() =>
        henTypeGroups.map((group) => ({
            groupId: `group_${group.henTypeId}`,
            headerName: group.name,
            headerAlign: 'center' as const,
            children: group.rateNames.map((rateName) => ({
                field: `ht_${group.henTypeId}_${rateName}`,
            })),
        })), [henTypeGroups]);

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
                                    {rate.rateDetails?.map((detail) => (
                                        <Box key={detail.id}>
                                            <Divider sx={{ mb: 0.5 }} />
                                            <Typography variant='caption' sx={{ fontWeight: 700 }}>
                                                {detail.henType?.name}
                                            </Typography>
                                            {Object.entries(detail.values || {}).map(([rateName, value]) => (
                                                <Typography key={rateName} variant='caption' display='block' color='text.secondary'>
                                                    {rateName}: {value !== null && value !== undefined ? `₹${Number(value).toFixed(2)}` : '-'}
                                                </Typography>
                                            ))}
                                        </Box>
                                    ))}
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
                    columnGroupingModel={columnGroupingModel}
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

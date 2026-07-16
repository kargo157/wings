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
    Chip,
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
import { alpha } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useQueryClient } from '@tanstack/react-query';
import { format, isToday } from 'date-fns';
import { henTypeColor } from './henTypeColors';
import { useGetApiRates, useGetApiRateNames, getGetApiRatesQueryKey } from '../../api/generated/rates/rates';
import type { Rate, RateDetail, RateName } from '../../api/generated/models';
import { resolveRateEntry, sameRateName } from '../../utils/rateNameUtils';
import AddRate from './AddRate';
import EditRate from './EditRate';
import DeleteRate from './DeleteRate';

// Hen type group shown as a first-level header spanning its rate-name columns
interface HenTypeGroup {
    henTypeId: number;
    name: string;
    rateNames: string[];
}

// Resolves through registry aliases so rows saved under a former spelling
// of a renamed rate name still display their value
const getDetailValue = (detail: RateDetail | undefined, rateName: string, registry?: RateName[]): number | null => {
    const values = (detail?.values || {}) as Record<string, number | null>;
    const value = resolveRateEntry(values, rateName, registry);
    return value !== null && value !== undefined ? Number(value) : null;
};

export default function RateList(): React.ReactElement {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const queryClient = useQueryClient();
    const { data: apiResponse, isLoading, error } = useGetApiRates();
    const { data: rateNamesResponse } = useGetApiRateNames();
    const rateNameRegistry = rateNamesResponse?.data;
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
                // A stored key that is just a former spelling of a configured
                // name (registry alias) must not become its own column
                if (!existing) {
                    const rateNames = [...configured];
                    valueKeys.forEach((k) => {
                        if (!rateNames.some((n) => sameRateName(n, k, rateNameRegistry))) {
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
                        if (!existing.rateNames.some((n) => sameRateName(n, k, rateNameRegistry))) {
                            existing.rateNames.push(k);
                        }
                    });
                }
            });
        });
        return Array.from(groups.values()).sort((a, b) => a.henTypeId - b.henTypeId);
    }, [rates, rateNameRegistry]);

    const columns: GridColDef[] = useMemo(() => {
        const valueColumns: GridColDef[] = henTypeGroups.flatMap((group, groupIndex) =>
            group.rateNames.map((rateName, nameIndex): GridColDef => {
                const bandClasses = [
                    groupIndex % 2 === 1 ? 'band-tint' : '',
                    nameIndex === 0 ? 'band-start' : '',
                ].filter(Boolean).join(' ');
                return {
                    field: `ht_${group.henTypeId}_${rateName}`,
                    headerName: rateName,
                    width: 112,
                    sortable: false,
                    disableColumnMenu: true,
                    headerClassName: bandClasses,
                    cellClassName: bandClasses,
                    renderCell: (params: GridRenderCellParams<Rate>) => {
                        const detail = params.row.rateDetails?.find((d) => d.henTypeId === group.henTypeId);
                        const value = getDetailValue(detail, rateName, rateNameRegistry);
                        return value !== null ? (
                            <Typography variant='body2' sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                                ₹{value.toFixed(2)}
                            </Typography>
                        ) : (
                            <Typography variant='body2' sx={{ color: 'text.disabled' }}>—</Typography>
                        );
                    },
                };
            }),
        );

        return [
            {
                field: 'date',
                headerName: 'Date',
                width: 150,
                renderCell: (params: GridRenderCellParams<Rate>) => {
                    if (!params.value) { return '—'; }
                    const dateValue = new Date(params.value);
                    return (
                        <Stack direction='row' spacing={0.8} alignItems='center'>
                            <Typography variant='body2' sx={{ fontWeight: 700 }}>
                                {format(dateValue, 'dd MMM yyyy')}
                            </Typography>
                            {isToday(dateValue) && (
                                <Chip label='Today' size='small' color='primary' sx={{ height: 18, fontSize: '0.62rem', fontWeight: 700 }} />
                            )}
                        </Stack>
                    );
                },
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
    }, [henTypeGroups, rateNameRegistry]);

    // Hen type name spans its rate-name columns as a grouped header
    const columnGroupingModel: GridColumnGroupingModel = useMemo(() =>
        henTypeGroups.map((group, groupIndex) => ({
            groupId: `group_${group.henTypeId}`,
            headerName: group.name,
            headerAlign: 'center' as const,
            renderHeaderGroup: () => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mx: 'auto' }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: henTypeColor(groupIndex), flexShrink: 0 }} />
                    <Typography variant='caption' sx={{ fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.68rem' }}>
                        {group.name}
                    </Typography>
                </Box>
            ),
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
                mb: 3,
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2.5 }, flexWrap: 'wrap' }}>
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
                        <Box component='span' sx={{ fontSize: '1.2em' }}>💰</Box> Rates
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
                                    {rate.rateDetails?.map((detail) => {
                                        const groupIndex = henTypeGroups.findIndex((g) => g.henTypeId === detail.henTypeId);
                                        return (
                                            <Box key={detail.id}>
                                                <Divider sx={{ mb: 0.5 }} />
                                                <Stack direction='row' spacing={0.8} alignItems='center'>
                                                    <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: henTypeColor(Math.max(groupIndex, 0)) }} />
                                                    <Typography variant='caption' sx={{ fontWeight: 700 }}>
                                                        {detail.henType?.name}
                                                    </Typography>
                                                </Stack>
                                                {Object.entries(detail.values || {}).map(([rateName, value]) => (
                                                    <Typography key={rateName} variant='caption' display='block' color='text.secondary' sx={{ pl: 1.9 }}>
                                                        {rateName}: {value !== null && value !== undefined ? `₹${Number(value).toFixed(2)}` : '—'}
                                                    </Typography>
                                                ))}
                                            </Box>
                                        );
                                    })}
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
                    getRowClassName={(params) =>
                        params.row.date && isToday(new Date(params.row.date)) ? 'row-today' : ''
                    }
                    columnHeaderHeight={52}
                    rowHeight={46}
                    initialState={{
                        pagination: {
                            paginationModel: { page: 0, pageSize: 10 },
                        },
                    }}
                    pageSizeOptions={[5, 10]}
                    autoHeight
                    disableRowSelectionOnClick
                    sx={(t) => ({
                        border: `1px solid ${t.palette.divider}`,
                        borderRadius: 3,
                        bgcolor: 'background.paper',
                        boxShadow: t.palette.mode === 'dark'
                            ? '0 1px 3px rgba(0, 0, 0, 0.5)'
                            : '0 1px 3px rgba(15, 23, 42, 0.08)',
                        overflow: 'hidden',
                        // Ledger-style column headers: small caps, room to wrap
                        '& .MuiDataGrid-columnHeaderTitle': {
                            whiteSpace: 'normal',
                            lineHeight: 1.2,
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            letterSpacing: '0.05em',
                            textTransform: 'uppercase',
                            color: 'text.secondary',
                        },
                        '& .MuiDataGrid-columnSeparator': { display: 'none' },
                        // Ledger rules: hen type row / rate-name row / body separations
                        '& .MuiDataGrid-columnHeader--filledGroup, & .MuiDataGrid-columnHeader--emptyGroup': {
                            borderBottom: `2px solid ${alpha(t.palette.primary.main, t.palette.mode === 'dark' ? 0.4 : 0.3)}`,
                            borderLeft: `1px solid ${t.palette.divider}`,
                            borderRight: `1px solid ${t.palette.divider}`,
                        },
                        '& .MuiDataGrid-columnHeaders': {
                            borderBottom: `2px solid ${alpha(t.palette.primary.main, t.palette.mode === 'dark' ? 0.5 : 0.35)}`,
                            borderTop: `1px solid ${t.palette.divider}`,
                        },
                        '& .MuiDataGrid-footerContainer': {
                            borderTop: `1px solid ${t.palette.divider}`,
                        },
                        // Hen type bands: alternating tint + dashed boundary between groups
                        '& .band-tint': {
                            bgcolor: alpha(t.palette.primary.main, t.palette.mode === 'dark' ? 0.05 : 0.03),
                        },
                        '& .band-start': {
                            borderLeft: `1px dashed ${t.palette.divider}`,
                        },
                        '& .row-today': {
                            bgcolor: alpha(t.palette.primary.main, t.palette.mode === 'dark' ? 0.12 : 0.06),
                            '&:hover': {
                                bgcolor: alpha(t.palette.primary.main, t.palette.mode === 'dark' ? 0.16 : 0.09),
                            },
                        },
                        '& .MuiDataGrid-cell': {
                            display: 'flex',
                            alignItems: 'center',
                            borderTop: `1px solid ${t.palette.divider}`,
                        },
                    })}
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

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
import { useGetApiHenTypes, getGetApiHenTypesQueryKey } from '../../api/generated/hen-types/hen-types';
import type { HenType } from '../../api/generated/models';
import AddHenType from './AddHenType';
import EditHenType from './EditHenType';
import DeleteHenType from './DeleteHenType';

export default function HenTypeList(): React.ReactElement {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const queryClient = useQueryClient();
    const { data: apiResponse, isLoading, error } = useGetApiHenTypes();
    const henTypes = apiResponse?.data || [];
    const [openAdd, setOpenAdd] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [selectedHenType, setSelectedHenType] = useState<HenType | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const handleSuccess = () => {
        queryClient.invalidateQueries({ queryKey: getGetApiHenTypesQueryKey() });
        setOpenAdd(false);
        setOpenEdit(false);
        setOpenDelete(false);
        setSelectedHenType(null);
    };

    const rows = useMemo(() => {
        if (!searchQuery) {return henTypes;}
        const q = searchQuery.toLowerCase();
        return henTypes.filter((h) =>
            h.name?.toLowerCase().includes(q) ||
            h.code?.toLowerCase().includes(q) ||
            h.description?.toLowerCase().includes(q),
        );
    }, [henTypes, searchQuery]);

    const columns: GridColDef[] = [
        { field: 'code', headerName: 'Code', width: 100 },
        { field: 'name', headerName: 'Name', width: 140 },
        {
            field: 'tentativePrice',
            headerName: 'Tentative Price',
            width: 120,
            renderCell: (params: GridRenderCellParams<HenType>) => (
                <Box>{params.row.tentativePrice ? `₹${Number(params.row.tentativePrice).toFixed(2)}` : '-'}</Box>
            ),
        },
        {
            field: 'billingPrice',
            headerName: 'Billing Price',
            width: 120,
            renderCell: (params: GridRenderCellParams<HenType>) => (
                <Box>{params.row.billingPrice ? `₹${Number(params.row.billingPrice).toFixed(2)}` : '-'}</Box>
            ),
        },
        {
            field: 'rates',
            headerName: 'Rates',
            width: 200,
            renderCell: (params: GridRenderCellParams<HenType>) => (
                <Box sx={{ fontSize: '0.85rem' }}>
                    {Array.isArray(params.row.rates) ? params.row.rates.join(', ') : 'Tentative Price'}
                </Box>
            ),
        },
        { field: 'description', headerName: 'Description', flex: 1, minWidth: 150 },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 120,
            sortable: false,
            filterable: false,
            renderCell: (params: GridRenderCellParams<HenType>) => (
                <Box>
                    <Tooltip title='Edit'>
                        <IconButton
                            size='small'
                            onClick={() => {
                                setSelectedHenType(params.row);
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
                                setSelectedHenType(params.row);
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
                Error loading hen types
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
                        🐔 Hen Types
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
                        Add Hen Type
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
                    {rows.map((henType) => (
                        <Card key={henType.id} variant='outlined'>
                            <CardContent sx={{ pb: '12px !important' }}>
                                <Stack spacing={1}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                                        <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                                            {henType.name}
                                        </Typography>
                                    </Box>
                                    <Typography variant='caption' color='text.secondary'>
                                        Code: {henType.code || '-'}
                                    </Typography>
                                    {henType.rates && (
                                        <Typography variant='caption' color='text.secondary'>
                                            Rates: {Array.isArray(henType.rates) ? henType.rates.join(', ') : 'Tentative Price'}
                                        </Typography>
                                    )}
                                    {henType.description && (
                                        <>
                                            <Divider />
                                            <Typography variant='body2'>
                                                {henType.description}
                                            </Typography>
                                        </>
                                    )}
                                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                                        <Tooltip title='Edit'>
                                            <IconButton
                                                size='small'
                                                onClick={() => {
                                                    setSelectedHenType(henType);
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
                                                    setSelectedHenType(henType);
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
                    initialState={{
                        pagination: {
                            paginationModel: { page: 0, pageSize: 10 },
                        },
                    }}
                    pageSizeOptions={[5, 10]}
                    autoHeight
                />
            )}

            <AddHenType
                open={openAdd}
                onClose={() => setOpenAdd(false)}
                onSuccess={handleSuccess}
            />

            {selectedHenType && (
                <>
                    <EditHenType
                        open={openEdit}
                        onClose={() => {
                            setOpenEdit(false);
                            setSelectedHenType(null);
                        }}
                        onSuccess={handleSuccess}
                        henType={selectedHenType}
                    />
                    <DeleteHenType
                        open={openDelete}
                        onClose={() => {
                            setOpenDelete(false);
                            setSelectedHenType(null);
                        }}
                        onSuccess={handleSuccess}
                        henType={selectedHenType}
                    />
                </>
            )}
        </Box>
    );
}

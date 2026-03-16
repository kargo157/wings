import { useState, useMemo, type FC } from 'react';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Divider,
    IconButton,
    Stack,
    Tooltip,
    Typography,
    useMediaQuery,
    useTheme,
    TextField,
    InputAdornment,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import { useQueryClient } from '@tanstack/react-query';
import {
    useGetApiPoultryFarms,
    usePostApiPoultryFarms,
    usePutApiPoultryFarmsId,
    useDeleteApiPoultryFarmsId,
    getGetApiPoultryFarmsQueryKey,
} from '../../api/generated/poultry-farms/poultry-farms';
import type { PoultryFarm, PoultryFarmInput } from '../../api/generated/models';
import AddPoultry from './AddPoultry';
import EditPoultry from './EditPoultry';
import DeletePoultry from './DeletePoultry';

const statusColors = {
    active: 'success',
    inactive: 'error',
    suspended: 'warning',
    pending: 'info',
} as const;

const PoultryList: FC = () => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const queryClient = useQueryClient();
    const { data: poultryFarms, isLoading, isError, error } = useGetApiPoultryFarms();

    const invalidatePoultry = () => {
        queryClient.invalidateQueries({ queryKey: getGetApiPoultryFarmsQueryKey() });
    };

    const { mutate: addPoultry } = usePostApiPoultryFarms({
        mutation: {
            onSuccess: invalidatePoultry,
        },
    });
    const { mutate: updatePoultry } = usePutApiPoultryFarmsId({
        mutation: {
            onSuccess: invalidatePoultry,
        },
    });
    const { mutate: deletePoultry } = useDeleteApiPoultryFarmsId({
        mutation: {
            onSuccess: invalidatePoultry,
        },
    });

    const [openAdd, setOpenAdd] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [selectedPoultry, setSelectedPoultry] = useState<PoultryFarm | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const handleAddPoultry = (newPoultry: PoultryFarmInput) => {
        addPoultry({ data: newPoultry });
        setOpenAdd(false);
    };

    const handleEditPoultry = (updatedPoultry: PoultryFarmInput) => {
        if (!selectedPoultry?.id) { return; }
        // We only pass the input data, but we need the ID to update
        // The child component EditPoultry likely calls this with PoultryFarmInput.
        // Or strictly we should align.
        // For now assuming handleEditPoultry receives input from the form which matches usage.
        updatePoultry({ id: selectedPoultry.id, data: updatedPoultry });
        setOpenEdit(false);
        setSelectedPoultry(null);
    };

    const handleDeletePoultry = () => {
        if (selectedPoultry?.id) {
            deletePoultry({ id: selectedPoultry.id });
            setOpenDelete(false);
            setSelectedPoultry(null);
        }
    };

    const rows = useMemo(() => {
        const data = poultryFarms?.data ?? [];
        if (!searchQuery) {return data;}
        const q = searchQuery.toLowerCase();
        return data.filter(f =>
            f.name?.toLowerCase().includes(q) ||
            f.code?.toLowerCase().includes(q) ||
            f.location?.toLowerCase().includes(q) ||
            f.owner?.toLowerCase().includes(q),
        );
    }, [poultryFarms, searchQuery]);

    const columns: GridColDef[] = [
        { field: 'code', headerName: 'Code', width: 100 },
        { field: 'name', headerName: 'Name', width: 200 },
        { field: 'location', headerName: 'Location', width: 250 },
        { field: 'owner', headerName: 'Owner', width: 150 },
        { field: 'pointOfContactName', headerName: 'Point of Contact', width: 150 },
        { field: 'pointOfContactPhone', headerName: 'Contact Phone', width: 150 },
        { field: 'phone', headerName: 'Phone', width: 150 },
        {
            field: 'status',
            headerName: 'Status',
            flex: 1,
            minWidth: 120,
            renderCell: (params: GridRenderCellParams<PoultryFarm, string>) => {
                if (!params.value) { return null; }
                const color = statusColors[params.value as keyof typeof statusColors] || 'default';
                return (
                    <Chip
                        label={params.value.charAt(0).toUpperCase() + params.value.slice(1)}
                        color={color}
                        size='small'
                    />
                );
            },
        },

        {
            field: 'actions',
            headerName: 'Actions',
            width: 120,
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <Box>
                    <Tooltip title='Edit'>
                        <IconButton
                            size='small'
                            onClick={() => {
                                setSelectedPoultry(params.row);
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
                                setSelectedPoultry(params.row);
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

    if (isError) {
        return (
            <Box sx={{ p: 3 }}>
                <Alert severity='error'>
                    Error loading poultry farms: {(error as Error).message}
                </Alert>
            </Box>
        );
    }

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', sm: 'center' },
                flexDirection: { xs: 'column', sm: 'row' },
                gap: { xs: 1.5, sm: 2 },
                mb: 2,
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, flexWrap: 'wrap' }}>
                    <Typography variant='h5' fontWeight={800} sx={{ color: 'text.primary', letterSpacing: -0.5, fontSize: { xs: '1.25rem', sm: '1.5rem' }, whiteSpace: 'nowrap' }}>
                        🏠 Poultry Farms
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
                        Add Poultry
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
                            height: { xs: 32, sm: 32 },
                            fontSize: '0.875rem',
                            bgcolor: 'action.hover',
                            borderRadius: 2,
                        },
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position='start'>
                                <SearchIcon sx={{ fontSize: { xs: 16, sm: 18 }, color: 'text.secondary' }} />
                            </InputAdornment>
                        ),
                    }}
                />
            </Box>

            {isMobile ? (
                <Stack spacing={1.2}>
                    {rows.map((farm: PoultryFarm) => {
                        const statusLabel = farm.status
                            ? farm.status.charAt(0).toUpperCase() + farm.status.slice(1)
                            : 'Unknown';
                        return (
                            <Card key={farm.id || farm.code} variant='outlined'>
                                <CardContent sx={{ pb: '12px !important' }}>
                                    <Stack spacing={1}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                                            <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                                                {farm.name || 'Poultry Farm'}
                                            </Typography>
                                            <Chip
                                                label={statusLabel}
                                                color={farm.status ? (statusColors[farm.status as keyof typeof statusColors] || 'default') : 'default'}
                                                size='small'
                                            />
                                        </Box>
                                        <Typography variant='caption' color='text.secondary'>
                                            Code: {farm.code || '-'}
                                        </Typography>
                                        <Divider />
                                        <Typography variant='body2'>
                                            Location: {farm.location || '-'}
                                        </Typography>
                                        <Typography variant='body2'>
                                            Owner: {farm.owner || '-'}
                                        </Typography>
                                        <Typography variant='body2'>
                                            Contact: {farm.pointOfContactName || '-'} ({farm.pointOfContactPhone || '-'})
                                        </Typography>
                                        <Typography variant='body2'>
                                            Phone: {farm.phone || '-'}
                                        </Typography>
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                                            <Tooltip title='Edit'>
                                                <IconButton
                                                    size='small'
                                                    onClick={() => {
                                                        setSelectedPoultry(farm);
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
                                                        setSelectedPoultry(farm);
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
                        );
                    })}
                </Stack>
            ) : (
                <Card sx={{ overflow: 'hidden' }}>
                    <DataGrid
                        rows={rows}
                        columns={columns}
                        getRowId={(row: PoultryFarm) => row.id || 0}
                        initialState={{
                            pagination: {
                                paginationModel: { page: 0, pageSize: 15 },
                            },
                        }}
                        pageSizeOptions={[15, 30, 50]}
                    />
                </Card>
            )}

            <AddPoultry
                open={openAdd}
                onClose={() => setOpenAdd(false)}
                onSubmit={handleAddPoultry}
            />

            {selectedPoultry && (
                <>
                    <EditPoultry
                        open={openEdit}
                        poultry={selectedPoultry}
                        onClose={() => {
                            setOpenEdit(false);
                            setSelectedPoultry(null);
                        }}
                        onSubmit={handleEditPoultry}
                    />

                    <DeletePoultry
                        open={openDelete}
                        poultry={selectedPoultry}
                        onClose={() => {
                            setOpenDelete(false);
                            setSelectedPoultry(null);
                        }}
                        onConfirm={handleDeletePoultry}
                    />
                </>
            )}
        </Box>
    );
};

export default PoultryList;

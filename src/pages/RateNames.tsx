import { useMemo, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Stack,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import SellIcon from '@mui/icons-material/Sell';
import { useQueryClient } from '@tanstack/react-query';
import {
    useGetApiRateNames,
    usePostApiRateNames,
    usePutApiRateNamesId,
    getGetApiRateNamesQueryKey,
} from '../api/generated/rates/rates';
import { useGetApiHenTypes, getGetApiHenTypesQueryKey } from '../api/generated/hen-types/hen-types';
import type { RateName } from '../api/generated/models';

type ApiError = { response?: { data?: { message?: string } } };

const errorMessage = (error: unknown): string =>
    (error as ApiError)?.response?.data?.message ?? 'Something went wrong. Please try again.';

export default function RateNames() {
    const queryClient = useQueryClient();
    const { data, isLoading, isError } = useGetApiRateNames();
    const { data: henTypesData } = useGetApiHenTypes();

    const [editTarget, setEditTarget] = useState<RateName | null>(null);
    const [editName, setEditName] = useState('');
    const [addOpen, setAddOpen] = useState(false);
    const [newName, setNewName] = useState('');

    const rateNames = useMemo(() => data?.data ?? [], [data]);
    const henTypes = useMemo(() => henTypesData?.data ?? [], [henTypesData]);

    // Which hen types currently use each name (by its current spelling)
    const usedBy = useMemo(() => {
        const map: Record<string, string[]> = {};
        rateNames.forEach((rn) => {
            const lower = (rn.name ?? '').toLowerCase();
            map[lower] = henTypes
                .filter((ht) => (ht.rates ?? []).some((r) => r.toLowerCase() === lower))
                .map((ht) => ht.name ?? ht.code ?? '');
        });
        return map;
    }, [rateNames, henTypes]);

    const invalidate = () => {
        queryClient.invalidateQueries({ queryKey: getGetApiRateNamesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetApiHenTypesQueryKey() });
    };

    const renameMutation = usePutApiRateNamesId({
        mutation: {
            onSuccess: () => {
                invalidate();
                setEditTarget(null);
                setEditName('');
            },
        },
    });

    const createMutation = usePostApiRateNames({
        mutation: {
            onSuccess: () => {
                invalidate();
                setAddOpen(false);
                setNewName('');
            },
        },
    });

    const columns: GridColDef[] = [
        {
            field: 'name',
            headerName: 'Rate Name',
            flex: 1,
            minWidth: 180,
            renderCell: (params: GridRenderCellParams<RateName>) => (
                <Typography variant='body2' sx={{ fontWeight: 700 }}>{params.value}</Typography>
            ),
        },
        {
            field: 'aliases',
            headerName: 'Previous Names',
            flex: 1,
            minWidth: 200,
            sortable: false,
            renderCell: (params: GridRenderCellParams<RateName>) => {
                const aliases = (params.value as string[] | undefined) ?? [];
                return aliases.length > 0 ? (
                    <Stack direction='row' spacing={0.5} sx={{ flexWrap: 'wrap', alignItems: 'center', height: '100%' }}>
                        {aliases.map((a) => (
                            <Chip key={a} label={a} size='small' variant='outlined' sx={{ opacity: 0.75 }} />
                        ))}
                    </Stack>
                ) : (
                    <Typography variant='body2' sx={{ color: 'text.disabled' }}>—</Typography>
                );
            },
        },
        {
            field: 'usedBy',
            headerName: 'Used By',
            flex: 1,
            minWidth: 200,
            sortable: false,
            renderCell: (params: GridRenderCellParams<RateName>) => {
                const names = usedBy[(params.row.name ?? '').toLowerCase()] ?? [];
                return names.length > 0 ? (
                    <Stack direction='row' spacing={0.5} sx={{ flexWrap: 'wrap', alignItems: 'center', height: '100%' }}>
                        {names.map((n) => (
                            <Chip key={n} label={n} size='small' color='primary' variant='outlined' />
                        ))}
                    </Stack>
                ) : (
                    <Typography variant='body2' sx={{ color: 'text.disabled' }}>Not in use</Typography>
                );
            },
        },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 100,
            sortable: false,
            filterable: false,
            renderCell: (params: GridRenderCellParams<RateName>) => (
                <Tooltip title='Rename'>
                    <IconButton
                        size='small'
                        color='primary'
                        onClick={() => {
                            setEditTarget(params.row);
                            setEditName(params.row.name ?? '');
                        }}
                    >
                        <EditIcon fontSize='small' />
                    </IconButton>
                </Tooltip>
            ),
        },
    ];

    if (isLoading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>;
    }
    if (isError) {
        return <Typography color='error' sx={{ p: 5 }}>Failed to load rate names.</Typography>;
    }

    return (
        <Box sx={{ p: { xs: 2, md: 4 } }}>
            <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', sm: 'center' },
                flexDirection: { xs: 'column', sm: 'row' },
                gap: { xs: 1.5, sm: 2 },
                mb: 2,
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, flexWrap: 'wrap' }}>
                    <Typography variant='h5' fontWeight={800} sx={{ color: 'text.primary', letterSpacing: -0.5, whiteSpace: 'nowrap', fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                        <SellIcon fontSize='inherit' color='primary' sx={{ verticalAlign: 'middle', mr: 1 }} />Rate Names
                    </Typography>
                    <Button
                        variant='contained'
                        startIcon={<AddIcon />}
                        onClick={() => { setNewName(''); setAddOpen(true); }}
                        sx={{
                            borderRadius: '10px',
                            height: { xs: 36, sm: 40 },
                            px: { xs: 1.5, sm: 2.5 },
                            fontSize: { xs: '0.75rem', sm: '0.875rem' },
                            fontWeight: 700,
                            textTransform: 'none',
                            boxShadow: '0 2px 8px rgba(99, 102, 241, 0.2)',
                            '&:hover': { boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)' },
                        }}
                    >
                        Add Rate Name
                    </Button>
                </Box>
            </Box>
            <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
                Every rate name used across hen types. Renaming is history-safe: rates already
                entered and all amounts stay exactly as they are — only new entries use the new name.
            </Typography>

            <DataGrid
                rows={rateNames}
                columns={columns}
                getRowId={(row: RateName) => row.id ?? 0}
                autoHeight
                disableRowSelectionOnClick
                initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                pageSizeOptions={[10, 25]}
            />

            {/* Rename dialog */}
            <Dialog open={editTarget !== null} onClose={() => setEditTarget(null)} maxWidth='xs' fullWidth>
                <DialogTitle>Rename Rate</DialogTitle>
                <DialogContent>
                    <Alert severity='info' sx={{ mb: 2 }}>
                        Renaming does not change existing rates or any calculated amount.
                        Hen types using <strong>{editTarget?.name}</strong> switch to the new
                        name for future entries.
                    </Alert>
                    <TextField
                        autoFocus
                        fullWidth
                        label='New name'
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        error={renameMutation.isError}
                        helperText={renameMutation.isError ? errorMessage(renameMutation.error) : undefined}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setEditTarget(null)}>Cancel</Button>
                    <Button
                        variant='contained'
                        disabled={!editName.trim() || renameMutation.isPending || editName.trim() === editTarget?.name}
                        onClick={() => {
                            if (editTarget?.id) {
                                renameMutation.mutate({ id: editTarget.id, data: { name: editName.trim() } });
                            }
                        }}
                    >
                        {renameMutation.isPending ? 'Renaming…' : 'Rename'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Add dialog */}
            <Dialog open={addOpen} onClose={() => setAddOpen(false)} maxWidth='xs' fullWidth>
                <DialogTitle>Add Rate Name</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        fullWidth
                        sx={{ mt: 1 }}
                        label='Rate name'
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        error={createMutation.isError}
                        helperText={createMutation.isError ? errorMessage(createMutation.error) : 'Assign it to a hen type to use it in daily rates'}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setAddOpen(false)}>Cancel</Button>
                    <Button
                        variant='contained'
                        disabled={!newName.trim() || createMutation.isPending}
                        onClick={() => createMutation.mutate({ data: { name: newName.trim() } })}
                    >
                        {createMutation.isPending ? 'Adding…' : 'Add'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

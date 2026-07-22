import { useMemo, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import MapIcon from '@mui/icons-material/Map';
import { useQueryClient } from '@tanstack/react-query';
import {
    useGetApiZones,
    usePostApiZones,
    usePutApiZonesId,
    useDeleteApiZonesId,
    getGetApiZonesQueryKey,
} from '../api/generated/zones/zones';
import { getGetApiShopsQueryKey } from '../api/generated/shops/shops';
import type { Zone } from '../api/generated/models';

type ApiError = { response?: { data?: { message?: string } } };

const errorMessage = (error: unknown): string =>
    (error as ApiError)?.response?.data?.message ?? 'Something went wrong. Please try again.';

export default function Zones() {
    const queryClient = useQueryClient();
    const { data, isLoading, isError } = useGetApiZones();

    const [editTarget, setEditTarget] = useState<Zone | null>(null);
    const [editName, setEditName] = useState('');
    const [editDescription, setEditDescription] = useState('');
    const [addOpen, setAddOpen] = useState(false);
    const [newName, setNewName] = useState('');
    const [newDescription, setNewDescription] = useState('');
    const [deleteTarget, setDeleteTarget] = useState<Zone | null>(null);

    const zones = useMemo(() => data?.data ?? [], [data]);

    const invalidate = () => {
        queryClient.invalidateQueries({ queryKey: getGetApiZonesQueryKey() });
        // Renaming a zone updates shops server-side, so refresh shops too.
        queryClient.invalidateQueries({ queryKey: getGetApiShopsQueryKey() });
    };

    const createMutation = usePostApiZones({
        mutation: {
            onSuccess: () => {
                invalidate();
                setAddOpen(false);
                setNewName('');
                setNewDescription('');
            },
        },
    });

    const updateMutation = usePutApiZonesId({
        mutation: {
            onSuccess: () => {
                invalidate();
                setEditTarget(null);
                setEditName('');
                setEditDescription('');
            },
        },
    });

    const deleteMutation = useDeleteApiZonesId({
        mutation: {
            onSuccess: () => {
                invalidate();
                setDeleteTarget(null);
            },
        },
    });

    const columns: GridColDef[] = [
        {
            field: 'name',
            headerName: 'Zone Name',
            flex: 1,
            minWidth: 180,
            renderCell: (params: GridRenderCellParams<Zone>) => (
                <Typography variant='body2' sx={{ fontWeight: 700 }}>{params.value}</Typography>
            ),
        },
        {
            field: 'description',
            headerName: 'Description',
            flex: 1.5,
            minWidth: 220,
            sortable: false,
            renderCell: (params: GridRenderCellParams<Zone>) =>
                params.value ? (
                    <Typography variant='body2'>{params.value}</Typography>
                ) : (
                    <Typography variant='body2' sx={{ color: 'text.disabled' }}>—</Typography>
                ),
        },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 120,
            sortable: false,
            filterable: false,
            renderCell: (params: GridRenderCellParams<Zone>) => (
                <Box>
                    <Tooltip title='Edit'>
                        <IconButton
                            size='small'
                            color='primary'
                            onClick={() => {
                                setEditTarget(params.row);
                                setEditName(params.row.name ?? '');
                                setEditDescription(params.row.description ?? '');
                            }}
                        >
                            <EditIcon fontSize='small' />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title='Delete'>
                        <IconButton
                            size='small'
                            color='error'
                            onClick={() => setDeleteTarget(params.row)}
                        >
                            <DeleteIcon fontSize='small' />
                        </IconButton>
                    </Tooltip>
                </Box>
            ),
        },
    ];

    if (isLoading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>;
    }
    if (isError) {
        return <Typography color='error' sx={{ p: 5 }}>Failed to load zones.</Typography>;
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
                        <MapIcon fontSize='inherit' color='primary' sx={{ verticalAlign: 'middle', mr: 1 }} />Zones
                    </Typography>
                    <Button
                        variant='contained'
                        startIcon={<AddIcon />}
                        onClick={() => { setNewName(''); setNewDescription(''); setAddOpen(true); }}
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
                        Add Zone
                    </Button>
                </Box>
            </Box>
            <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
                Reusable delivery zones. These appear in the Zone dropdown when adding or editing
                a shop. Renaming a zone updates every shop that uses it.
            </Typography>

            <DataGrid
                rows={zones}
                columns={columns}
                getRowId={(row: Zone) => row.id ?? 0}
                autoHeight
                disableRowSelectionOnClick
                initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                pageSizeOptions={[10, 25, 50]}
            />

            {/* Add dialog */}
            <Dialog open={addOpen} onClose={() => setAddOpen(false)} maxWidth='xs' fullWidth>
                <DialogTitle>Add Zone</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        fullWidth
                        sx={{ mt: 1 }}
                        label='Zone name'
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        error={createMutation.isError}
                        helperText={createMutation.isError ? errorMessage(createMutation.error) : undefined}
                    />
                    <TextField
                        fullWidth
                        sx={{ mt: 2 }}
                        label='Description (optional)'
                        value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setAddOpen(false)}>Cancel</Button>
                    <Button
                        variant='contained'
                        disabled={!newName.trim() || createMutation.isPending}
                        onClick={() => createMutation.mutate({ data: { name: newName.trim(), description: newDescription.trim() || null } })}
                    >
                        {createMutation.isPending ? 'Adding…' : 'Add'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Edit dialog */}
            <Dialog open={editTarget !== null} onClose={() => setEditTarget(null)} maxWidth='xs' fullWidth>
                <DialogTitle>Edit Zone</DialogTitle>
                <DialogContent>
                    <Alert severity='info' sx={{ mb: 2 }}>
                        Renaming <strong>{editTarget?.name}</strong> updates every shop currently using it.
                    </Alert>
                    <TextField
                        autoFocus
                        fullWidth
                        label='Zone name'
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        error={updateMutation.isError}
                        helperText={updateMutation.isError ? errorMessage(updateMutation.error) : undefined}
                    />
                    <TextField
                        fullWidth
                        sx={{ mt: 2 }}
                        label='Description (optional)'
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setEditTarget(null)}>Cancel</Button>
                    <Button
                        variant='contained'
                        disabled={!editName.trim() || updateMutation.isPending}
                        onClick={() => {
                            if (editTarget?.id) {
                                updateMutation.mutate({ id: editTarget.id, data: { name: editName.trim(), description: editDescription.trim() || null } });
                            }
                        }}
                    >
                        {updateMutation.isPending ? 'Saving…' : 'Save'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete dialog */}
            <Dialog open={deleteTarget !== null} onClose={() => setDeleteTarget(null)} maxWidth='xs' fullWidth>
                <DialogTitle>Delete Zone</DialogTitle>
                <DialogContent>
                    <Alert severity='warning'>
                        Delete zone <strong>{deleteTarget?.name}</strong>? Shops already assigned to it keep
                        their current zone value, but it won't appear in the dropdown anymore.
                    </Alert>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteTarget(null)}>Cancel</Button>
                    <Button
                        variant='contained'
                        color='error'
                        disabled={deleteMutation.isPending}
                        onClick={() => {
                            if (deleteTarget?.id) {
                                deleteMutation.mutate({ id: deleteTarget.id });
                            }
                        }}
                    >
                        {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

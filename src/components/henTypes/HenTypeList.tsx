import { useState, useMemo } from 'react';
import {
    Box,
    Button,
    IconButton,
    Tooltip,
    CircularProgress,
    Alert,
    Typography,
} from '@mui/material';
import {
    DataGrid,
    type GridColDef,
    type GridRenderCellParams,
} from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useQueryClient } from '@tanstack/react-query';
import {
    useGetApiHenTypes,
    useDeleteApiHenTypesId,
    getGetApiHenTypesQueryKey,
} from '../../api/generated/hen-types/hen-types';
import type { HenType } from '../../api/generated/models';
import HenTypeForm from './HenTypeForm';
import { formatDateTime } from '../../utils/dateFormat';

export default function HenTypeList() {
    const queryClient = useQueryClient();
    const { data, isLoading, isError, error } = useGetApiHenTypes();
    const [openForm, setOpenForm] = useState(false);
    const [editingHenType, setEditingHenType] = useState<HenType | null>(null);

    const deleteMutation = useDeleteApiHenTypesId({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiHenTypesQueryKey() });
            },
        },
    });

    const handleAddClose = () => {
        setOpenForm(false);
        setEditingHenType(null);
    };

    const handleEdit = (henType: HenType) => {
        setEditingHenType(henType);
        setOpenForm(true);
    };

    const handleDelete = (id: number) => {
        if (window.confirm('Are you sure you want to delete this hen type?')) {
            deleteMutation.mutate({ id });
        }
    };

    const columns = useMemo<GridColDef[]>(
        () => [
            {
                field: 'code',
                headerName: 'Code',
                width: 150,
                renderCell: (params: GridRenderCellParams<HenType>) => (
                    <Typography variant='body2' sx={{ fontWeight: 500 }}>
                        {params.value}
                    </Typography>
                ),
            },
            {
                field: 'name',
                headerName: 'Name',
                flex: 1,
                minWidth: 200,
            },
            {
                field: 'description',
                headerName: 'Description',
                flex: 2,
                minWidth: 300,
                renderCell: (params: GridRenderCellParams<HenType>) => (
                    <Typography variant='body2' sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                    }}>
                        {params.value || '-'}
                    </Typography>
                ),
            },
            {
                field: 'createdAt',
                headerName: 'Created At',
                width: 180,
                valueFormatter: (value) => formatDateTime(value as string),
            },
            {
                field: 'updatedAt',
                headerName: 'Updated At',
                width: 180,
                valueFormatter: (value) => formatDateTime(value as string),
            },
            {
                field: 'actions',
                type: 'actions',
                headerName: 'Actions',
                width: 100,
                getActions: (params: GridRenderCellParams<HenType>) => [
                    <Tooltip title='Edit Hen Type' key='edit'>
                        <IconButton onClick={() => handleEdit(params.row)} size='small'>
                            <EditIcon />
                        </IconButton>
                    </Tooltip>,
                    <Tooltip title='Delete Hen Type' key='delete'>
                        <IconButton
                            onClick={() => handleDelete(params.row.id as number)}
                            size='small'
                            color='error'
                        >
                            <DeleteIcon />
                        </IconButton>
                    </Tooltip>,
                ],
            },
        ],
        [],
    );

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
                    Error loading hen types: {(error as Error).message}
                </Alert>
            </Box>
        );
    }

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant='h5' component='h1'>
                    Hen Types
                </Typography>
                <Button
                    variant='contained'
                    startIcon={<AddIcon />}
                    onClick={() => setOpenForm(true)}
                >
                    Add Hen Type
                </Button>
            </Box>

            <DataGrid
                rows={data?.data || []}
                columns={columns}
                getRowId={(row) => row.id || 0}
                initialState={{
                    pagination: {
                        paginationModel: {
                            pageSize: 10,
                        },
                    },
                }}
                pageSizeOptions={[5, 10, 25, 50]}
                disableRowSelectionOnClick
                autoHeight
                sx={{
                    '& .MuiDataGrid-cell': {
                        py: 1,
                    },
                }}
            />

            <HenTypeForm
                open={openForm}
                onClose={handleAddClose}
                henType={editingHenType}
            />
        </Box>
    );
}

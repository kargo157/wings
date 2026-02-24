import { useState } from 'react';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';
import { Box, Button, Chip, IconButton, Tooltip, CircularProgress, Alert } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useQueryClient } from '@tanstack/react-query';
import { useGetApiShops, getGetApiShopsQueryKey } from '../../api/generated/shops/shops';
import type { Shop } from '../../api/generated/models';
import AddShop from './AddShop';
import EditShop from './EditShop';
import DeleteShop from './DeleteShop';

const statusColors: Record<string, 'success' | 'error' | 'warning' | 'info' | 'default'> = {
    active: 'success',
    inactive: 'error',
    suspended: 'warning',
    pending: 'info',
};

export default function ShopList(): React.ReactElement {
    const queryClient = useQueryClient();
    const { data: apiResponse, isLoading, error } = useGetApiShops();
    const shops = apiResponse?.data || [];
    const [openAdd, setOpenAdd] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [selectedShop, setSelectedShop] = useState<Shop | null>(null);

    const handleSuccess = () => {
        queryClient.invalidateQueries({ queryKey: getGetApiShopsQueryKey() });
        setOpenAdd(false);
        setOpenEdit(false);
        setOpenDelete(false);
        setSelectedShop(null);
    };

    const columns: GridColDef[] = [
        { field: 'code', headerName: 'Code', width: 100 },
        { field: 'name', headerName: 'Name', width: 200 },
        { field: 'owner', headerName: 'Owner', width: 150 },
        {
            field: 'discountPrice',
            headerName: 'Discount Price',
            width: 140,
            renderCell: (params: GridRenderCellParams<Shop, number>) => {
                const value = Number(params.value ?? 0);
                return value.toFixed(2);
            },
        },
        { field: 'phoneNumber', headerName: 'Phone Number', width: 150 },
        { field: 'location', headerName: 'Location', width: 250 },
        {
            field: 'status',
            headerName: 'Status',
            flex: 1,
            minWidth: 120,
            renderCell: (params: GridRenderCellParams<Shop, string>) => {
                if (!params.value) { return null; }
                return (
                    <Chip
                        label={params.value ? (params.value.charAt(0).toUpperCase() + params.value.slice(1)) : ''}
                        color={statusColors[params.value as keyof typeof statusColors] || 'default'}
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
                                setSelectedShop(params.row);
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
                                setSelectedShop(params.row);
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
                Error loading shops
            </Alert>
        );
    }

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ mb: 2 }}>
                <Button
                    variant='contained'
                    startIcon={<AddIcon />}
                    onClick={() => setOpenAdd(true)}
                >
                    Add Shop
                </Button>
            </Box>

            <DataGrid
                rows={shops}
                columns={columns}
                getRowId={(row) => row.code}
                initialState={{
                    pagination: {
                        paginationModel: { page: 0, pageSize: 10 },
                    },
                }}
                pageSizeOptions={[5, 10]}
                autoHeight
            />

            <AddShop
                open={openAdd}
                onClose={() => setOpenAdd(false)}
                onSuccess={handleSuccess}
            />

            {selectedShop && (
                <>
                    <EditShop
                        open={openEdit}
                        onClose={() => {
                            setOpenEdit(false);
                            setSelectedShop(null);
                        }}
                        onSuccess={handleSuccess}
                        shop={selectedShop}
                    />
                    <DeleteShop
                        open={openDelete}
                        onClose={() => {
                            setOpenDelete(false);
                            setSelectedShop(null);
                        }}
                        onSuccess={handleSuccess}
                        shop={selectedShop}
                    />
                </>
            )}
        </Box>
    );
}

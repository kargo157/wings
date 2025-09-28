import React, { useState } from 'react';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';
import { Box, Button, Chip, IconButton, Tooltip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import type { Shop } from '../../types/shop';
import { shopMockData } from '../../mock/ShopMock';
import AddShop from './AddShop';
import EditShop from './EditShop';
import DeleteShop from './DeleteShop';

const statusColors = {
    active: 'success',
    inactive: 'error',
    suspended: 'warning',
    pending: 'info',
} as const;

export default function ShopList(): React.ReactElement {
    const [shops, setShops] = useState<Shop[]>(shopMockData);
    const [openAdd, setOpenAdd] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [selectedShop, setSelectedShop] = useState<Shop | null>(null);

    const handleAdd = (newShop: Shop) => {
        setShops([...shops, newShop]);
        setOpenAdd(false);
    };

    const handleEdit = (updatedShop: Shop) => {
        setShops(shops.map(shop =>
            shop.code === updatedShop.code ? updatedShop : shop,
        ));
        setOpenEdit(false);
        setSelectedShop(null);
    };

    const handleDelete = (code: string) => {
        setShops(shops.filter(shop => shop.code !== code));
        setOpenDelete(false);
        setSelectedShop(null);
    };

    const columns: GridColDef[] = [
        { field: 'code', headerName: 'Code', width: 100 },
        { field: 'name', headerName: 'Name', width: 200 },
        { field: 'owner', headerName: 'Owner', width: 150 },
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
                        label={params.value.charAt(0).toUpperCase() + params.value.slice(1)}
                        color={statusColors[params.value as keyof typeof statusColors]}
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
                onAdd={handleAdd}
                existingCodes={shops.map(shop => shop.code)}
            />

            {selectedShop && (
                <>
                    <EditShop
                        open={openEdit}
                        onClose={() => {
                            setOpenEdit(false);
                            setSelectedShop(null);
                        }}
                        onEdit={handleEdit}
                        shop={selectedShop}
                        existingCodes={shops.map(shop => shop.code)}
                    />
                    <DeleteShop
                        open={openDelete}
                        onClose={() => {
                            setOpenDelete(false);
                            setSelectedShop(null);
                        }}
                        onDelete={() => handleDelete(selectedShop.code)}
                        shop={selectedShop}
                    />
                </>
            )}
        </Box>
    );
}
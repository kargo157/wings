import React, { useState } from 'react';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';
import { Box, Button, Chip, IconButton, Tooltip } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { type Poultry } from '../../types/poultry';
import { poultryMockData } from '../../mock/PoultryMock';
import AddPoultry from './AddPoultry';
import EditPoultry from './EditPoultry';
import DeletePoultry from './DeletePoultry';

const statusColors = {
    active: 'success',
    inactive: 'error',
    suspended: 'warning',
    pending: 'info',
} as const;

const PoultryList: React.FC = () => {
    const [poultries, setPoultries] = useState<Poultry[]>(poultryMockData);
    const [openAdd, setOpenAdd] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [selectedPoultry, setSelectedPoultry] = useState<Poultry | null>(null);

    const handleAddPoultry = (newPoultry: Omit<Poultry, 'poultry_id'>) => {
        setPoultries([...poultries, { ...newPoultry, poultry_id: `P${String(poultries.length + 1).padStart(3, '0')}` }]);
        setOpenAdd(false);
    };

    const handleEditPoultry = (updatedPoultry: Poultry) => {
        setPoultries(poultries.map(p => p.poultry_id === updatedPoultry.poultry_id ? updatedPoultry : p));
        setOpenEdit(false);
        setSelectedPoultry(null);
    };

    const handleDeletePoultry = (poultryId: string) => {
        setPoultries(poultries.filter(p => p.poultry_id !== poultryId));
        setOpenDelete(false);
        setSelectedPoultry(null);
    };

    const columns: GridColDef[] = [
        { field: 'poultry_id', headerName: 'ID', width: 100 },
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
            renderCell: (params: GridRenderCellParams<Poultry, string>) => {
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

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ mb: 2 }}>
                <Button
                    variant='contained'
                    startIcon={<AddIcon />}
                    onClick={() => setOpenAdd(true)}
                >
                    Add Poultry
                </Button>
            </Box>

            <DataGrid
                rows={poultries}
                columns={columns}
                getRowId={(row) => row.poultry_id}
                initialState={{
                    pagination: {
                        paginationModel: { page: 0, pageSize: 10 },
                    },
                }}
                pageSizeOptions={[5, 10]}
                autoHeight
            />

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
                        onConfirm={() => handleDeletePoultry(selectedPoultry.poultry_id)}
                    />
                </>
            )}
        </Box>
    );
};

export default PoultryList;
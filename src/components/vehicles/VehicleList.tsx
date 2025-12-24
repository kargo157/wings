import { useState, useMemo } from 'react';
import {
    Box,
    Button,
    Chip,
    IconButton,
    Tooltip,
} from '@mui/material';
import {
    DataGrid,
    type GridColDef,
    type GridRenderCellParams,
} from '@mui/x-data-grid';
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import type { Vehicle } from '../../api/generated/models';
import VehicleForm from './VehicleForm';
import DeleteVehicle from './DeleteVehicle';

interface VehicleListProps {
    vehicles: Vehicle[];
    onAddVehicle: (vehicle: Omit<Vehicle, 'vehicleId'>) => void;
    onEditVehicle: (vehicle: Vehicle) => void;
    onDeleteVehicle: (vehicle: Vehicle) => void;
}

const statusColors = {
    available: 'success',
    'in-use': 'info',
    maintenance: 'warning',
    retired: 'error',
} as const;

export default function VehicleList({ vehicles, onAddVehicle, onEditVehicle, onDeleteVehicle }: VehicleListProps) {
    const [formOpen, setFormOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
    const [isEditing, setIsEditing] = useState(false);


    const handleAddClick = () => {
        setSelectedVehicle(null);
        setIsEditing(false);
        setFormOpen(true);
    };

    const handleEditClick = (vehicle: Vehicle) => {
        setSelectedVehicle(vehicle);
        setIsEditing(true);
        setFormOpen(true);
    };

    const handleDeleteClick = (vehicle: Vehicle) => {
        setSelectedVehicle(vehicle);
        setDeleteOpen(true);
    };

    const handleFormSubmit = (vehicleData: Vehicle) => {
        if (isEditing && selectedVehicle) {
            onEditVehicle(vehicleData);
        } else {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { vehicleId, ...rest } = vehicleData;
            onAddVehicle(rest);
        }
        setFormOpen(false);
        setSelectedVehicle(null);
        setIsEditing(false);
    };

    const handleConfirmDelete = () => {
        if (selectedVehicle) {
            onDeleteVehicle(selectedVehicle);
            setDeleteOpen(false);
            setSelectedVehicle(null);
        }
    };

    const columns = useMemo<GridColDef[]>(
        () => [
            {
                field: 'registrationNumber',
                headerName: 'Registration Number',
                flex: 1,
                minWidth: 150,
            },
            {
                field: 'vehicleType',
                headerName: 'Vehicle Type',
                flex: 1,
                minWidth: 120,
                renderCell: (params: GridRenderCellParams<Vehicle, string>) => {
                    if (!params.value) { return null; }
                    return params.value.charAt(0).toUpperCase() + params.value.slice(1);
                },
            },
            {
                field: 'make',
                headerName: 'Make / Model',
                flex: 1,
                minWidth: 150,
                renderCell: (params: GridRenderCellParams<Vehicle>) =>
                    `${params.row.make || ''} ${params.row.model || ''}`,
            },
            {
                field: 'henCapacity',
                headerName: 'Hen Capacity',
                flex: 1,
                minWidth: 120,
            },
            {
                field: 'status',
                headerName: 'Status',
                flex: 1,
                minWidth: 120,
                renderCell: (params: GridRenderCellParams<Vehicle, string>) => {
                    if (!params.value) { return null; }
                    const color = statusColors[params.value as keyof typeof statusColors] || 'default';
                    return (
                        <Chip
                            label={params.value.charAt(0).toUpperCase() + params.value.slice(1)}
                            color={color}
                            size='small'
                            variant='outlined'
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
                renderCell: (params: GridRenderCellParams<Vehicle>) => (
                    <Box>
                        <Tooltip title='Edit'>
                            <IconButton
                                size='small'
                                onClick={() => handleEditClick(params.row)}
                                color='primary'
                            >
                                <EditIcon />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title='Delete'>
                            <IconButton
                                size='small'
                                onClick={() => handleDeleteClick(params.row)}
                                color='error'
                            >
                                <DeleteIcon />
                            </IconButton>
                        </Tooltip>
                    </Box>
                ),
            },
        ],
        [],
    );

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ mb: 2 }}>
                <Button
                    variant='contained'
                    startIcon={<AddIcon />}
                    onClick={handleAddClick}
                >
                    Add Vehicle
                </Button>
            </Box>

            <DataGrid
                rows={vehicles}
                columns={columns}
                getRowId={(row: Vehicle) => row.vehicleId || ''}
                initialState={{
                    pagination: {
                        paginationModel: { pageSize: 10 },
                    },
                }}
                pageSizeOptions={[5, 10, 25]}
                disableRowSelectionOnClick
            />

            <VehicleForm
                open={formOpen}
                onClose={() => {
                    setFormOpen(false);
                    setSelectedVehicle(null);
                    setIsEditing(false);
                }}
                onSubmit={handleFormSubmit}
                initialData={selectedVehicle || undefined}
            />

            <DeleteVehicle
                open={deleteOpen}
                onClose={() => {
                    setDeleteOpen(false);
                    setSelectedVehicle(null);
                }}
                onConfirm={handleConfirmDelete}
                vehicleId={selectedVehicle?.vehicleId || ''}
            />
        </Box>
    );
}

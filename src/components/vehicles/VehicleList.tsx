import { useState, useMemo } from 'react';
import {
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Divider,
    IconButton,
    Stack,
    Tooltip,
    Typography,
    useMediaQuery,
    useTheme,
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
    onAddVehicle: (vehicle: Omit<Vehicle, 'id'>) => void;
    onEditVehicle: (vehicle: Vehicle) => void;
    onDeleteVehicle: (vehicle: Vehicle) => void;
}

const statusColors: Record<string, 'success' | 'info' | 'warning' | 'error' | 'default'> = {
    'Active': 'success',
    'Inactive': 'error',
    'Maintenance': 'warning',
};

export default function VehicleList({ vehicles, onAddVehicle, onEditVehicle, onDeleteVehicle }: VehicleListProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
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
            const { id, ...rest } = vehicleData;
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
                    const color = statusColors[params.value] || 'default';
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

            {isMobile ? (
                <Stack spacing={1.2}>
                    {vehicles.map((vehicle) => {
                        const statusLabel = vehicle.status
                            ? vehicle.status.charAt(0).toUpperCase() + vehicle.status.slice(1)
                            : 'Unknown';
                        return (
                            <Card key={vehicle.id || vehicle.registrationNumber} variant='outlined'>
                                <CardContent sx={{ pb: '12px !important' }}>
                                    <Stack spacing={1}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                                            <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                                                {vehicle.registrationNumber}
                                            </Typography>
                                            <Chip
                                                label={statusLabel}
                                                color={statusColors[statusLabel] || 'default'}
                                                size='small'
                                                variant='outlined'
                                            />
                                        </Box>
                                        <Divider />
                                        <Typography variant='body2'>
                                            Type: {vehicle.vehicleType || '-'}
                                        </Typography>
                                        <Typography variant='body2'>
                                            Make/Model: {`${vehicle.make || ''} ${vehicle.model || ''}`.trim() || '-'}
                                        </Typography>
                                        <Typography variant='body2'>
                                            Hen Capacity: {vehicle.henCapacity || '-'}
                                        </Typography>
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                                            <Tooltip title='Edit'>
                                                <IconButton
                                                    size='small'
                                                    onClick={() => handleEditClick(vehicle)}
                                                    color='primary'
                                                >
                                                    <EditIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title='Delete'>
                                                <IconButton
                                                    size='small'
                                                    onClick={() => handleDeleteClick(vehicle)}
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
                <DataGrid
                    rows={vehicles}
                    columns={columns}
                    getRowId={(row: Vehicle) => row.id || 0}
                    initialState={{
                        pagination: {
                            paginationModel: { pageSize: 10 },
                        },
                    }}
                    pageSizeOptions={[5, 10, 25]}
                    disableRowSelectionOnClick
                />
            )}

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
                vehicleId={selectedVehicle?.id || 0}
            />
        </Box>
    );
}

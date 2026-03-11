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
    TextField,
    InputAdornment,
} from '@mui/material';
import {
    DataGrid,
    type GridColDef,
    type GridRenderCellParams,
} from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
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

const getServiceStatusColor = (daysUntilService?: number | null): 'error' | 'warning' | 'success' => {
    if (daysUntilService === null || daysUntilService === undefined) return 'success';
    if (daysUntilService < 0) return 'error'; // Overdue
    if (daysUntilService <= 30) return 'warning'; // Due soon
    return 'success'; // Good
};

const getServiceStatusLabel = (daysUntilService?: number | null): string => {
    if (daysUntilService === null || daysUntilService === undefined) return 'No service date';
    if (daysUntilService < 0) return `Overdue by ${Math.abs(daysUntilService)} days`;
    if (daysUntilService === 0) return 'Due today';
    return `Due in ${daysUntilService} days`;
};

export default function VehicleList({ vehicles, onAddVehicle, onEditVehicle, onDeleteVehicle }: VehicleListProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [formOpen, setFormOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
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

    const rows = useMemo(() => {
        if (!searchQuery) return vehicles;
        const q = searchQuery.toLowerCase();
        return vehicles.filter(v =>
            v.registrationNumber?.toLowerCase().includes(q) ||
            v.model?.toLowerCase().includes(q) ||
            v.vehicleType?.toLowerCase().includes(q)
        );
    }, [vehicles, searchQuery]);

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
                field: 'daysUntilService',
                headerName: 'Service Status',
                flex: 1.2,
                minWidth: 180,
                renderCell: (params: GridRenderCellParams<Vehicle, number | null>) => {
                    const daysUntilService = params.value;
                    const color = getServiceStatusColor(daysUntilService);
                    const label = getServiceStatusLabel(daysUntilService);
                    const icon = daysUntilService && daysUntilService < 0 ? <WarningIcon /> : <CheckCircleIcon />;
                    return (
                        <Chip
                            icon={icon}
                            label={label}
                            color={color}
                            size='small'
                            variant='outlined'
                        />
                    );
                },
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
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography variant='h5' fontWeight={800} sx={{ color: 'text.primary', letterSpacing: -0.5 }}>
                        🚛 Vehicles
                    </Typography>
                    <Button variant='contained' size="small" startIcon={<AddIcon />} onClick={handleAddClick} sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}>
                        Add Vehicle
                    </Button>
                </Box>
                <TextField
                    size="small"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    sx={{
                        width: 200,
                        '& .MuiInputBase-root': {
                            height: 32,
                            fontSize: '0.875rem',
                            bgcolor: 'action.hover',
                            borderRadius: 2,
                        }
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                            </InputAdornment>
                        ),
                    }}
                />
            </Box>

            {isMobile ? (
                <Stack spacing={1.2}>
                    {rows.map((vehicle) => {
                        const statusLabel = vehicle.status
                            ? vehicle.status.charAt(0).toUpperCase() + vehicle.status.slice(1)
                            : 'Unknown';
                        const serviceStatusLabel = getServiceStatusLabel(vehicle.daysUntilService);
                        const serviceStatusColor = getServiceStatusColor(vehicle.daysUntilService);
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
                                        {vehicle.daysUntilService !== undefined && vehicle.daysUntilService !== null && (
                                            <Chip
                                                label={serviceStatusLabel}
                                                color={serviceStatusColor}
                                                size='small'
                                                variant='outlined'
                                                sx={{ alignSelf: 'flex-start' }}
                                            />
                                        )}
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
                    rows={rows}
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

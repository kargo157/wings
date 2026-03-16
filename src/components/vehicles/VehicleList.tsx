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
import BuildIcon from '@mui/icons-material/Build';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import SearchIcon from '@mui/icons-material/Search';
import type { Vehicle, VehicleMaintenanceItem, VehicleDieselItem } from '../../api/generated/models';
import VehicleForm from './VehicleForm';
import DeleteVehicle from './DeleteVehicle';
import QuickAddMaintenanceDialog from './QuickAddMaintenanceDialog';
import QuickAddDieselDialog from './QuickAddDieselDialog';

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

const getServiceStatusLabel = (daysUntilService?: number | null, serviceDate?: string | null): string => {
    if (daysUntilService === null || daysUntilService === undefined) {return 'No service date';}
    const date = serviceDate ? new Date(serviceDate) : null;
    const dateStr = date ? date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
    if (daysUntilService < 0) {return `${dateStr}(${Math.abs(daysUntilService)}d ago)`;}
    return `${dateStr}(${daysUntilService}d)`;
};

const getComplianceDateInfo = (dateStr?: string | null): { label: string; urgent: boolean } => {
    if (!dateStr) {return { label: '-', urgent: false };}
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const date = new Date(dateStr);
    date.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    const label = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    if (diffDays < 0) {return { label: `${label} (${Math.abs(diffDays)}d ago)`, urgent: true };}
    if (diffDays <= 10) {return { label: `${label} (${diffDays}d)`, urgent: true };}
    return { label: `${label} (${diffDays}d)`, urgent: false };
};

export default function VehicleList({ vehicles, onAddVehicle, onEditVehicle, onDeleteVehicle }: VehicleListProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [formOpen, setFormOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [maintenanceDialogOpen, setMaintenanceDialogOpen] = useState(false);
    const [dieselDialogOpen, setDieselDialogOpen] = useState(false);
    const [maintenanceTarget, setMaintenanceTarget] = useState<Vehicle | null>(null);
    const [dieselTarget, setDieselTarget] = useState<Vehicle | null>(null);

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

    const handleMaintenanceClick = (vehicle: Vehicle) => {
        setMaintenanceTarget(vehicle);
        setMaintenanceDialogOpen(true);
    };

    const handleDieselClick = (vehicle: Vehicle) => {
        setDieselTarget(vehicle);
        setDieselDialogOpen(true);
    };

    const handleAddMaintenance = (record: VehicleMaintenanceItem) => {
        if (!maintenanceTarget) {return;}
        const updatedVehicle: Vehicle = {
            ...maintenanceTarget,
            maintenance: [...(maintenanceTarget.maintenance || []), record],
        };
        onEditVehicle(updatedVehicle);
        setMaintenanceDialogOpen(false);
        setMaintenanceTarget(null);
    };

    const handleAddDiesel = (record: VehicleDieselItem) => {
        if (!dieselTarget) {return;}
        const updatedVehicle: Vehicle = {
            ...dieselTarget,
            diesel: [...(dieselTarget.diesel || []), record],
        };
        onEditVehicle(updatedVehicle);
        setDieselDialogOpen(false);
        setDieselTarget(null);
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
        if (!searchQuery) {return vehicles;}
        const q = searchQuery.toLowerCase();
        return vehicles.filter(v =>
            v.registrationNumber?.toLowerCase().includes(q) ||
            v.model?.toLowerCase().includes(q) ||
            v.vehicleType?.toLowerCase().includes(q),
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
                flex: 1.3,
                minWidth: 220,
                renderCell: (params: GridRenderCellParams<Vehicle, number | null>) => {
                    const label = getServiceStatusLabel(params.value, params.row.serviceDate);
                    const urgent = params.value !== null && params.value !== undefined && params.value <= 10;
                    return <Typography variant='body2' sx={{ color: urgent ? 'error.main' : 'inherit' }}>{label}</Typography>;
                },
            },
            {
                field: 'insuranceDate',
                headerName: 'Insurance Exp',
                flex: 1,
                minWidth: 160,
                renderCell: (params: GridRenderCellParams<Vehicle, string>) => {
                    const { label, urgent } = getComplianceDateInfo(params.value);
                    return <Typography variant='body2' sx={{ color: urgent ? 'error.main' : 'inherit' }}>{label}</Typography>;
                },
            },
            {
                field: 'fcDueDate',
                headerName: 'FC Due',
                flex: 1,
                minWidth: 160,
                renderCell: (params: GridRenderCellParams<Vehicle, string>) => {
                    const { label, urgent } = getComplianceDateInfo(params.value);
                    return <Typography variant='body2' sx={{ color: urgent ? 'error.main' : 'inherit' }}>{label}</Typography>;
                },
            },
            {
                field: 'taxDate',
                headerName: 'Tax Due',
                flex: 1,
                minWidth: 160,
                renderCell: (params: GridRenderCellParams<Vehicle, string>) => {
                    const { label, urgent } = getComplianceDateInfo(params.value);
                    return <Typography variant='body2' sx={{ color: urgent ? 'error.main' : 'inherit' }}>{label}</Typography>;
                },
            },
            {
                field: 'permitDate',
                headerName: 'Permit Exp',
                flex: 1,
                minWidth: 160,
                renderCell: (params: GridRenderCellParams<Vehicle, string>) => {
                    const { label, urgent } = getComplianceDateInfo(params.value);
                    return <Typography variant='body2' sx={{ color: urgent ? 'error.main' : 'inherit' }}>{label}</Typography>;
                },
            },
            {
                field: 'pollutionDate',
                headerName: 'Pollution Due',
                flex: 1,
                minWidth: 160,
                renderCell: (params: GridRenderCellParams<Vehicle, string>) => {
                    const { label, urgent } = getComplianceDateInfo(params.value);
                    return <Typography variant='body2' sx={{ color: urgent ? 'error.main' : 'inherit' }}>{label}</Typography>;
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
                width: 220,
                sortable: false,
                filterable: false,
                renderCell: (params: GridRenderCellParams<Vehicle>) => (
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Tooltip title='Add Maintenance'>
                            <IconButton
                                size='small'
                                onClick={() => handleMaintenanceClick(params.row)}
                                color='warning'
                            >
                                <BuildIcon fontSize='small' />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title='Add Diesel'>
                            <IconButton
                                size='small'
                                onClick={() => handleDieselClick(params.row)}
                                color='info'
                            >
                                <LocalGasStationIcon fontSize='small' />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title='Edit'>
                            <IconButton
                                size='small'
                                onClick={() => handleEditClick(params.row)}
                                color='primary'
                            >
                                <EditIcon fontSize='small' />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title='Delete'>
                            <IconButton
                                size='small'
                                onClick={() => handleDeleteClick(params.row)}
                                color='error'
                            >
                                <DeleteIcon fontSize='small' />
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
            <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', sm: 'center' },
                flexDirection: { xs: 'column', sm: 'row' },
                gap: { xs: 2, sm: 3 },
                mb: 3,
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, flexWrap: 'wrap' }}>
                    <Typography
                        variant='h4'
                        sx={{
                            fontWeight: 900,
                            color: 'text.primary',
                            letterSpacing: '-0.02em',
                            display: 'flex',
                            alignItems: 'center',
                            gap: { xs: 0.5, sm: 1.5 },
                            whiteSpace: 'nowrap',
                            fontSize: { xs: '1.5rem', sm: '2.125rem' },
                        }}
                    >
                        <Box component='span' sx={{ fontSize: { xs: '1em', sm: '1.2em' } }}>🚛</Box> Vehicles
                    </Typography>
                    <Button
                        variant='contained'
                        startIcon={<AddIcon />}
                        onClick={handleAddClick}
                        size='small'
                        sx={{
                            borderRadius: '12px',
                            textTransform: 'none',
                            fontWeight: 700,
                            height: { xs: 36, sm: 44 },
                            px: { xs: 2, sm: 3 },
                            whiteSpace: 'nowrap',
                            boxShadow: '0 4px 14px 0 rgba(99, 102, 241, 0.39)',
                            '&:hover': {
                                boxShadow: '0 6px 20px rgba(99, 102, 241, 0.23)',
                            },
                        }}
                    >
                        Add Vehicle
                    </Button>
                </Box>
                <TextField
                    size='small'
                    placeholder='Search vehicles...'
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    sx={{
                        width: { xs: '100%', sm: 280 },
                        '& .MuiInputBase-root': {
                            height: { xs: 36, sm: 44 },
                            bgcolor: theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.5)' : 'rgba(255, 255, 255, 0.5)',
                            borderRadius: '14px',
                            backdropFilter: 'blur(8px)',
                            border: '1px solid rgba(255, 255, 255, 0.05)',
                        },
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position='start'>
                                <SearchIcon sx={{ fontSize: { xs: 18, sm: 20 }, color: 'text.secondary', ml: 0.5 }} />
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
                        const serviceStatusLabel = getServiceStatusLabel(vehicle.daysUntilService, vehicle.serviceDate);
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
                                        {vehicle.serviceDate && (() => { const urgent = vehicle.daysUntilService !== null && vehicle.daysUntilService !== undefined && vehicle.daysUntilService <= 10; return (
                                            <Typography variant='body2' sx={{ color: urgent ? 'error.main' : 'inherit' }}>
                                                Service: {serviceStatusLabel}
                                            </Typography>
                                        ); })()}
                                        {vehicle.insuranceDate && (() => { const { label, urgent } = getComplianceDateInfo(vehicle.insuranceDate); return (
                                            <Typography variant='body2' sx={{ color: urgent ? 'error.main' : 'inherit' }}>
                                                Insurance Exp: {label}
                                            </Typography>
                                        ); })()}
                                        {vehicle.fcDueDate && (() => { const { label, urgent } = getComplianceDateInfo(vehicle.fcDueDate); return (
                                            <Typography variant='body2' sx={{ color: urgent ? 'error.main' : 'inherit' }}>
                                                FC Due: {label}
                                            </Typography>
                                        ); })()}
                                        {vehicle.taxDate && (() => { const { label, urgent } = getComplianceDateInfo(vehicle.taxDate); return (
                                            <Typography variant='body2' sx={{ color: urgent ? 'error.main' : 'inherit' }}>
                                                Tax Due: {label}
                                            </Typography>
                                        ); })()}
                                        {vehicle.permitDate && (() => { const { label, urgent } = getComplianceDateInfo(vehicle.permitDate); return (
                                            <Typography variant='body2' sx={{ color: urgent ? 'error.main' : 'inherit' }}>
                                                Permit Exp: {label}
                                            </Typography>
                                        ); })()}
                                        {vehicle.pollutionDate && (() => { const { label, urgent } = getComplianceDateInfo(vehicle.pollutionDate); return (
                                            <Typography variant='body2' sx={{ color: urgent ? 'error.main' : 'inherit' }}>
                                                Pollution Due: {label}
                                            </Typography>
                                        ); })()}
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5, flexWrap: 'wrap' }}>
                                            <Tooltip title='Add Maintenance'>
                                                <IconButton
                                                    size='small'
                                                    onClick={() => handleMaintenanceClick(vehicle)}
                                                    color='warning'
                                                >
                                                    <BuildIcon fontSize='small' />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title='Add Diesel'>
                                                <IconButton
                                                    size='small'
                                                    onClick={() => handleDieselClick(vehicle)}
                                                    color='info'
                                                >
                                                    <LocalGasStationIcon fontSize='small' />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title='Edit'>
                                                <IconButton
                                                    size='small'
                                                    onClick={() => handleEditClick(vehicle)}
                                                    color='primary'
                                                >
                                                    <EditIcon fontSize='small' />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title='Delete'>
                                                <IconButton
                                                    size='small'
                                                    onClick={() => handleDeleteClick(vehicle)}
                                                    color='error'
                                                >
                                                    <DeleteIcon fontSize='small' />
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

            <QuickAddMaintenanceDialog
                open={maintenanceDialogOpen}
                onClose={() => {
                    setMaintenanceDialogOpen(false);
                    setMaintenanceTarget(null);
                }}
                onAdd={handleAddMaintenance}
                vehicleRegistration={maintenanceTarget?.registrationNumber || ''}
            />

            <QuickAddDieselDialog
                open={dieselDialogOpen}
                onClose={() => {
                    setDieselDialogOpen(false);
                    setDieselTarget(null);
                }}
                onAdd={handleAddDiesel}
                vehicleRegistration={dieselTarget?.registrationNumber || ''}
            />
        </Box>
    );
}

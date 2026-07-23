import { type FC } from 'react';
import { Box, CircularProgress, Alert } from '@mui/material';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import {
    useGetApiVehicles,
    usePutApiVehiclesId,
    getGetApiVehiclesQueryKey,
} from '../../api/generated/vehicles/vehicles';
import type {
    Vehicle,
    VehicleInput,
    VehicleMaintenanceItem,
    VehicleDieselItem,
    VehicleInputMaintenanceItem,
    VehicleInputDieselItem,
} from '../../api/generated/models';
import FuelMaintenanceDashboard from './FuelMaintenanceDashboard';
import type { EntryType } from './fuelMaintenanceShared';

// Keep only complete records so the PUT payload passes backend validation. Mirrors VehiclesDetails.
const sanitizeMaintenance = (records?: VehicleMaintenanceItem[]): VehicleInputMaintenanceItem[] | undefined => {
    if (!records || records.length === 0) { return undefined; }
    return records
        .filter((r) => r.date && r.price !== undefined)
        .map((r) => ({ date: r.date as string, price: r.price as number, details: r.details ?? '' }));
};

const sanitizeDiesel = (records?: VehicleDieselItem[]): VehicleInputDieselItem[] | undefined => {
    if (!records || records.length === 0) { return undefined; }
    return records
        .filter((r) => r.date && r.amount !== undefined)
        .map((r) => ({ date: r.date as string, amount: r.amount as number, amountPerLiter: r.amountPerLiter, vehicleKM: r.vehicleKM }));
};

// A fuel/maintenance entry only changes the nested arrays, but the PUT expects the whole vehicle.
const buildVehicleInput = (v: Vehicle): VehicleInput => ({
    registrationNumber: v.registrationNumber!,
    vehicleType: v.vehicleType!,
    henCapacity: v.henCapacity!,
    make: v.make,
    purchaseYear: v.purchaseYear,
    status: v.status,
    maintenance: sanitizeMaintenance(v.maintenance),
    serviceDate: v.serviceDate,
    diesel: sanitizeDiesel(v.diesel),
    insuranceDate: v.insuranceDate,
    fcDueDate: v.fcDueDate,
    taxDate: v.taxDate,
    permitDate: v.permitDate,
    permitByState: v.permitByState,
    pollutionDate: v.pollutionDate,
});

const FuelMaintenanceDetails: FC = () => {
    const queryClient = useQueryClient();
    const { data, isLoading, isError, error } = useGetApiVehicles();

    const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetApiVehiclesQueryKey() });
    const { mutate: updateVehicle, isPending } = usePutApiVehiclesId({ mutation: { onSuccess: invalidate } });

    const vehicles = data?.data ?? [];

    // Append a fuel or maintenance record to a vehicle and persist the whole vehicle back.
    const handleLog = (vehicleId: number, type: EntryType, item: VehicleDieselItem | VehicleMaintenanceItem) => {
        const vehicle = vehicles.find((v) => v.id === vehicleId);
        if (!vehicle) { return; }
        const updated: Vehicle = type === 'Fuel'
            ? { ...vehicle, diesel: [...(vehicle.diesel ?? []), item as VehicleDieselItem] }
            : { ...vehicle, maintenance: [...(vehicle.maintenance ?? []), item as VehicleMaintenanceItem] };
        updateVehicle(
            { id: vehicleId, data: buildVehicleInput(updated) },
            {
                onSuccess: () => toast.success(type === 'Fuel' ? 'Fuel refill logged' : 'Maintenance logged'),
                onError: () => toast.error('Could not save. Please try again.'),
            },
        );
    };

    // Remove one entry by its index within the vehicle's diesel/maintenance array.
    const handleDelete = (vehicleId: number, type: EntryType, index: number) => {
        const vehicle = vehicles.find((v) => v.id === vehicleId);
        if (!vehicle) { return; }
        const updated: Vehicle = type === 'Fuel'
            ? { ...vehicle, diesel: (vehicle.diesel ?? []).filter((_, i) => i !== index) }
            : { ...vehicle, maintenance: (vehicle.maintenance ?? []).filter((_, i) => i !== index) };
        updateVehicle(
            { id: vehicleId, data: buildVehicleInput(updated) },
            {
                onSuccess: () => toast.success('Entry removed'),
                onError: () => toast.error('Could not remove. Please try again.'),
            },
        );
    };

    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 6 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (isError) {
        return (
            <Box sx={{ p: 3 }}>
                <Alert severity='error'>Error loading vehicles: {(error as Error)?.message}</Alert>
            </Box>
        );
    }

    return (
        <FuelMaintenanceDashboard
            vehicles={vehicles}
            isSaving={isPending}
            onLog={handleLog}
            onDelete={handleDelete}
        />
    );
};

export default FuelMaintenanceDetails;

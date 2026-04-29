import { type FC } from 'react';
import { Box, CircularProgress, Alert } from '@mui/material';
import VehicleList from './VehicleList';
import { useQueryClient } from '@tanstack/react-query';
import {
    useGetApiVehicles,
    usePostApiVehicles,
    usePutApiVehiclesId,
    useDeleteApiVehiclesId,
    getGetApiVehiclesQueryKey,
} from '../../api/generated/vehicles/vehicles';
import type { Vehicle, VehicleInput, VehicleMaintenanceItem, VehicleDieselItem, VehicleInputMaintenanceItem, VehicleInputDieselItem } from '../../api/generated/models';

const VehiclesDetails: FC = () => {
    const queryClient = useQueryClient();
    const { data: vehicles, isLoading, isError, error } = useGetApiVehicles();

    const invalidateVehicles = () => {
        queryClient.invalidateQueries({ queryKey: getGetApiVehiclesQueryKey() });
    };

    const { mutate: addVehicle } = usePostApiVehicles({
        mutation: {
            onSuccess: invalidateVehicles,
        },
    });
    const { mutate: updateVehicle } = usePutApiVehiclesId({
        mutation: {
            onSuccess: invalidateVehicles,
        },
    });
    const { mutate: deleteVehicle } = useDeleteApiVehiclesId({
        mutation: {
            onSuccess: invalidateVehicles,
        },
    });

    const sanitizeMaintenanceRecords = (records?: VehicleMaintenanceItem[]): VehicleInputMaintenanceItem[] | undefined => {
        if (!records || records.length === 0) {return undefined;}
        return records
            .filter((record) => record.date && record.price !== undefined)
            .map((record) => ({
                date: record.date as string,
                price: record.price as number,
                details: record.details ?? '',
            }));
    };

    const sanitizeDieselRecords = (records?: VehicleDieselItem[]): VehicleInputDieselItem[] | undefined => {
        if (!records || records.length === 0) {return undefined;}
        return records
            .filter((record) => record.date && record.amount !== undefined)
            .map((record) => ({
                date: record.date as string,
                amount: record.amount as number,
                amountPerLiter: record.amountPerLiter,
                vehicleKM: record.vehicleKM,
            }));
    };

    const buildVehicleInput = (vehicle: Omit<Vehicle, 'id'> | Vehicle): VehicleInput => ({
        registrationNumber: vehicle.registrationNumber!,
        vehicleType: vehicle.vehicleType!,
        henCapacity: vehicle.henCapacity!,
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year,
        status: vehicle.status,
        maintenance: sanitizeMaintenanceRecords(vehicle.maintenance),
        serviceDate: vehicle.serviceDate,
        diesel: sanitizeDieselRecords(vehicle.diesel),
        insuranceDate: vehicle.insuranceDate,
        fcDueDate: vehicle.fcDueDate,
        taxDate: vehicle.taxDate,
        permitDate: vehicle.permitDate,
        permitByState: vehicle.permitByState,
        pollutionDate: vehicle.pollutionDate,
    });

    const handleAddVehicle = (vehicleData: Omit<Vehicle, 'id'>) => {
        if (!vehicleData.registrationNumber || !vehicleData.vehicleType || vehicleData.henCapacity === undefined) {
            return;
        }
        addVehicle({ data: buildVehicleInput(vehicleData) });
    };

    const handleEditVehicle = (updatedVehicle: Vehicle) => {
        if (!updatedVehicle.id) { return; }
        if (!updatedVehicle.registrationNumber || !updatedVehicle.vehicleType || updatedVehicle.henCapacity === undefined) {
            return;
        }
        updateVehicle({ id: updatedVehicle.id, data: buildVehicleInput(updatedVehicle) });
    };

    const handleDeleteVehicle = (vehicleToDelete: Vehicle) => {
        if (vehicleToDelete.id) {
            deleteVehicle({ id: vehicleToDelete.id });
        }
    };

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
                    Error loading vehicles: {(error as Error).message}
                </Alert>
            </Box>
        );
    }

    return (
        <VehicleList
            vehicles={vehicles?.data ?? []}
            onAddVehicle={handleAddVehicle}
            onEditVehicle={handleEditVehicle}
            onDeleteVehicle={handleDeleteVehicle}
        />
    );
};

export default VehiclesDetails;

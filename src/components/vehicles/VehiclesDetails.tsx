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

    // Helper to convert maintenance items to input format
    const sanitizeMaintenanceRecords = (records?: VehicleMaintenanceItem[]): VehicleInputMaintenanceItem[] | undefined => {
        if (!records || records.length === 0) return undefined;
        return records
            .filter((record) => record.date && record.price && record.details)
            .map((record) => ({
                date: record.date as string,
                price: record.price as number,
                details: record.details as string,
            }));
    };

    // Helper to convert diesel items to input format
    const sanitizeDieselRecords = (records?: VehicleDieselItem[]): VehicleInputDieselItem[] | undefined => {
        if (!records || records.length === 0) return undefined;
        return records
            .filter((record) => record.date && record.amount)
            .map((record) => ({
                date: record.date as string,
                amount: record.amount as number,
            }));
    };

    const handleAddVehicle = (vehicleData: Omit<Vehicle, 'id'>) => {
        // Validate required fields for VehicleInput
        if (
            !vehicleData.registrationNumber ||
            !vehicleData.vehicleType ||
            vehicleData.henCapacity === undefined
        ) {
            console.error('Missing required fields for creating vehicle');
            return;
        }

        const input: VehicleInput = {
            registrationNumber: vehicleData.registrationNumber,
            vehicleType: vehicleData.vehicleType,
            henCapacity: vehicleData.henCapacity,
            make: vehicleData.make,
            model: vehicleData.model,
            year: vehicleData.year,
            status: vehicleData.status,
            maintenance: sanitizeMaintenanceRecords(vehicleData.maintenance),
            serviceDate: vehicleData.serviceDate,
            avgMileage: vehicleData.avgMileage,
            diesel: sanitizeDieselRecords(vehicleData.diesel),
        };

        addVehicle({ data: input });
    };

    const handleEditVehicle = (updatedVehicle: Vehicle) => {
        if (!updatedVehicle.id) { return; }

        if (
            !updatedVehicle.registrationNumber ||
            !updatedVehicle.vehicleType ||
            updatedVehicle.henCapacity === undefined
        ) {
            console.error('Missing required fields for updating vehicle');
            return;
        }

        const input: VehicleInput = {
            registrationNumber: updatedVehicle.registrationNumber,
            vehicleType: updatedVehicle.vehicleType,
            henCapacity: updatedVehicle.henCapacity,
            make: updatedVehicle.make,
            model: updatedVehicle.model,
            year: updatedVehicle.year,
            status: updatedVehicle.status,
            maintenance: sanitizeMaintenanceRecords(updatedVehicle.maintenance),
            serviceDate: updatedVehicle.serviceDate,
            avgMileage: updatedVehicle.avgMileage,
            diesel: sanitizeDieselRecords(updatedVehicle.diesel),
        };

        updateVehicle({ id: updatedVehicle.id, data: input });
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
        <Box sx={{ width: '100%' }}>
            <VehicleList
                vehicles={vehicles?.data ?? []}
                onAddVehicle={handleAddVehicle}
                onEditVehicle={handleEditVehicle}
                onDeleteVehicle={handleDeleteVehicle}
            />
        </Box>
    );
};

export default VehiclesDetails;

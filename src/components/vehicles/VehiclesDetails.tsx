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
import type { Vehicle, VehicleInput } from '../../api/generated/models';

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

    const handleAddVehicle = (vehicleData: Omit<Vehicle, 'vehicleId'>) => {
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
            vehicleId: '',
            registrationNumber: vehicleData.registrationNumber,
            vehicleType: vehicleData.vehicleType,
            henCapacity: vehicleData.henCapacity,
            make: vehicleData.make,
            model: vehicleData.model,
            status: vehicleData.status,
        };

        addVehicle({ data: input });
    };

    const handleEditVehicle = (updatedVehicle: Vehicle) => {
        if (!updatedVehicle.vehicleId) { return; }

        if (
            !updatedVehicle.registrationNumber ||
            !updatedVehicle.vehicleType ||
            updatedVehicle.henCapacity === undefined
        ) {
            console.error('Missing required fields for updating vehicle');
            return;
        }

        const input: VehicleInput = {
            vehicleId: updatedVehicle.vehicleId,
            registrationNumber: updatedVehicle.registrationNumber,
            vehicleType: updatedVehicle.vehicleType,
            henCapacity: updatedVehicle.henCapacity,
            make: updatedVehicle.make,
            model: updatedVehicle.model,
            status: updatedVehicle.status,
        };

        updateVehicle({ id: updatedVehicle.vehicleId, data: input });
    };

    const handleDeleteVehicle = (vehicleToDelete: Vehicle) => {
        if (vehicleToDelete.vehicleId) {
            deleteVehicle({ id: vehicleToDelete.vehicleId });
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

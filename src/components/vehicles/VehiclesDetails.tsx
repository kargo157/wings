import React, { useState } from 'react';
import {
    Box,
} from '@mui/material';
import type { Vehicle } from '../../types/vehicle';
import { vehicleMockData } from '../../mock/VehicleMock';
import VehicleList from './VehicleList';

const VehiclesDetails: React.FC = () => {
    const [vehicles, setVehicles] = useState<Vehicle[]>(vehicleMockData);

    const handleAddVehicle = (vehicleData: Omit<Vehicle, 'vehicleId'>) => {
        const newVehicle: Vehicle = {
            ...vehicleData,
            vehicleId: `v-${Date.now()}`,
        };
        setVehicles((prev) => [...prev, newVehicle]);
    };

    const handleEditVehicle = (updatedVehicle: Vehicle) => {
        setVehicles((prev) =>
            prev.map((vehicle) =>
                vehicle.vehicleId === updatedVehicle.vehicleId ? updatedVehicle : vehicle,
            ),
        );
    };

    const handleDeleteVehicle = (vehicleToDelete: Vehicle) => {
        setVehicles((prev) =>
            prev.filter((vehicle) => vehicle.vehicleId !== vehicleToDelete.vehicleId),
        );
    };

    return (
        <Box sx={{ width: '100%' }}>
            <VehicleList
                vehicles={vehicles}
                onAddVehicle={handleAddVehicle}
                onEditVehicle={handleEditVehicle}
                onDeleteVehicle={handleDeleteVehicle}
            />
        </Box>
    );
};

export default VehiclesDetails;

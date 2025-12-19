import React from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
} from '@mui/material';

interface DeleteVehicleProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    vehicleId: string;
}

export default function DeleteVehicle({ open, onClose, onConfirm }: DeleteVehicleProps) {
    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>Delete Vehicle</DialogTitle>
            <DialogContent>
                <Typography>
                    Are you sure you want to delete this vehicle? This action cannot be undone.
                </Typography>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button
                    onClick={() => {
                        onConfirm();
                        onClose();
                    }}
                    color='error'
                    variant='contained'
                >
                    Delete
                </Button>
            </DialogActions>
        </Dialog>
    );
}

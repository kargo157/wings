import React from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
} from '@mui/material';

interface DeleteShopOrdersProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    orderID: string;
}

export default function DeleteShopOrders({
    open,
    onClose,
    onConfirm,
    orderID,
}: DeleteShopOrdersProps) {
    return (
        <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
            <DialogTitle>Delete Shop Order</DialogTitle>
            <DialogContent>
                <Typography>
                    Are you sure you want to delete the order with ID: {orderID}? This action cannot be undone.
                </Typography>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={onConfirm} color='error' variant='contained'>
                    Delete
                </Button>
            </DialogActions>
        </Dialog>
    );
}
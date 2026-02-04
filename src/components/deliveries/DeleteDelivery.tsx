import type { FC } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
} from '@mui/material';
import type { Delivery } from '../../api/generated/models';

interface DeleteDeliveryProps {
    open: boolean;
    delivery: Delivery | null;
    orderCode?: string;
    onClose: () => void;
    onConfirm: () => void;
    isDeleting?: boolean;
}

const DeleteDelivery: FC<DeleteDeliveryProps> = ({
    open,
    delivery,
    orderCode,
    onClose,
    onConfirm,
    isDeleting = false,
}) => {
    if (!delivery) { return null; }

    return (
        <Dialog
            open={open}
            onClose={onClose}
            aria-labelledby='delete-dialog-title'
            aria-describedby='delete-dialog-description'
        >
            <DialogTitle id='delete-dialog-title'>Confirm Delete Delivery</DialogTitle>
            <DialogContent>
                <DialogContentText id='delete-dialog-description'>
                    Are you sure you want to delete the delivery for Order {orderCode || 'Unknown'}? This action cannot be
                    undone.
                </DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} color='primary' disabled={isDeleting}>
                    Cancel
                </Button>
                <Button
                    onClick={onConfirm}
                    color='error'
                    variant='contained'
                    autoFocus
                    disabled={isDeleting}
                >
                    {isDeleting ? 'Deleting...' : 'Delete'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default DeleteDelivery;

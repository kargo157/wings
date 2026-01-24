import type { FC } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
} from '@mui/material';
import type { DeliveryLineItem } from '../../api/generated/models';

interface DeleteDeliveryLineItemProps {
    open: boolean;
    lineItem: DeliveryLineItem | null;
    onClose: () => void;
    onConfirm: () => void;
    isDeleting?: boolean;
}

const DeleteDeliveryLineItem: FC<DeleteDeliveryLineItemProps> = ({
    open,
    lineItem,
    onClose,
    onConfirm,
    isDeleting = false,
}) => {
    if (!lineItem) { return null; }

    return (
        <Dialog
            open={open}
            onClose={onClose}
            aria-labelledby='delete-dialog-title'
            aria-describedby='delete-dialog-description'
        >
            <DialogTitle id='delete-dialog-title'>Confirm Delete Delivery Stop</DialogTitle>
            <DialogContent>
                <DialogContentText id='delete-dialog-description'>
                    Are you sure you want to delete delivery stop #{lineItem.stopSequence}? This action cannot be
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

export default DeleteDeliveryLineItem;

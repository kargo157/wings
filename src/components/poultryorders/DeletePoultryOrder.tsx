import type { FC } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
} from '@mui/material';
import type { PoultryOrder } from '../../api/generated/models';

interface DeletePoultryOrderProps {
    open: boolean;
    poultryOrder: PoultryOrder | null;
    onClose: () => void;
    onConfirm: () => void;
    isDeleting?: boolean;
}

const DeletePoultryOrder: FC<DeletePoultryOrderProps> = ({
    open,
    poultryOrder,
    onClose,
    onConfirm,
    isDeleting = false,
}) => {
    if (!poultryOrder) {
        return null;
    }

    return (
        <Dialog
            open={open}
            onClose={onClose}
            aria-labelledby='delete-dialog-title'
            aria-describedby='delete-dialog-description'
        >
            <DialogTitle id='delete-dialog-title'>Confirm Delete Poultry Order</DialogTitle>
            <DialogContent>
                <DialogContentText id='delete-dialog-description'>
                    Are you sure you want to delete poultry order{' '}
                    <strong>{poultryOrder.poultryOrderCode}</strong> from{' '}
                    <strong>{poultryOrder.poultryFarmName}</strong>? This action cannot be undone.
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

export default DeletePoultryOrder;

import { type FC } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
} from '@mui/material';

interface DeleteDeliveryProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    deliveryID: string;
}

const DeleteDelivery: FC<DeleteDeliveryProps> = ({ open, onClose, onConfirm, deliveryID }) => (
    <Dialog open={open} onClose={onClose} maxWidth='xs' fullWidth>
        <DialogTitle>Delete Delivery</DialogTitle>
        <DialogContent>
            <Typography>
                Are you sure you want to delete this delivery ({deliveryID})? This action cannot be undone.
            </Typography>
        </DialogContent>
        <DialogActions>
            <Button onClick={onClose} variant='outlined'>
                Cancel
            </Button>
            <Button onClick={onConfirm} variant='contained' color='error'>
                Delete
            </Button>
        </DialogActions>
    </Dialog>
);

export default DeleteDelivery;

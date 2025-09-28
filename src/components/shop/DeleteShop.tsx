import React, { type FC } from 'react';
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
} from '@mui/material';
import type { Shop } from '../../types/shop';

interface DeleteShopProps {
    open: boolean;
    onClose: () => void;
    onDelete: () => void;
    shop: Shop;
}

const DeleteShop: FC<DeleteShopProps> = ({ open, onClose, onDelete, shop }): React.ReactElement => (
    <Dialog open={open} onClose={onClose}>
        <DialogTitle>Delete Shop</DialogTitle>
        <DialogContent>
            <Typography>
                Are you sure you want to delete the shop &quot;{shop.name}&quot; (Code: {shop.code})?
                This action cannot be undone.
            </Typography>
        </DialogContent>
        <DialogActions>
            <Button onClick={onClose}>Cancel</Button>
            <Button onClick={onDelete} color='error' variant='contained'>
                Delete
            </Button>
        </DialogActions>
    </Dialog>
);

export default DeleteShop;
import { type FC } from 'react';
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
    Alert,
} from '@mui/material';
import { useDeleteApiShopsId } from '../../api/generated/shops/shops';
import type { Shop } from '../../api/generated/models';

interface DeleteShopProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    shop: Shop;
}

const DeleteShop: FC<DeleteShopProps> = ({ open, onClose, onSuccess, shop }): React.ReactElement => {
    const { mutate: deleteShop, isPending, error } = useDeleteApiShopsId();

    const handleDelete = () => {
        if (shop.id) {
            deleteShop({ id: shop.id }, {
                onSuccess: () => {
                    onSuccess();
                },
            });
        }
    };

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>Delete Shop</DialogTitle>
            <DialogContent>
                {error && (
                    <Alert severity='error' sx={{ mb: 2 }}>
                        Failed to delete shop: {error.message}
                    </Alert>
                )}
                <Typography>
                    Are you sure you want to delete the shop &quot;{shop.name}&quot; (Code: {shop.code})?
                    This action cannot be undone.
                </Typography>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button
                    onClick={handleDelete}
                    color='error'
                    variant='contained'
                    disabled={isPending}
                >
                    {isPending ? 'Deleting...' : 'Delete'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default DeleteShop;
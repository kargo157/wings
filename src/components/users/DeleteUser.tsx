import type { FC } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
} from '@mui/material';
import type { User } from '../../api/generated/models';

interface DeleteUserProps {
    open: boolean;
    user: User | null;
    onClose: () => void;
    onConfirm: () => void;
    isDeleting?: boolean;
}

const DeleteUser: FC<DeleteUserProps> = ({
    open,
    user,
    onClose,
    onConfirm,
    isDeleting = false,
}) => {
    if (!user) { return null; }

    return (
        <Dialog
            open={open}
            onClose={onClose}
            aria-labelledby='delete-dialog-title'
            aria-describedby='delete-dialog-description'
        >
            <DialogTitle id='delete-dialog-title'>Confirm Delete User</DialogTitle>
            <DialogContent>
                <DialogContentText id='delete-dialog-description'>
                    Are you sure you want to delete user {user.fullName}? This action cannot be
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

export default DeleteUser;
import type { FC } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
} from '@mui/material';
import type { User } from '../../mock/userMock';

interface DeleteUserProps {
    open: boolean;
    user: User | null;
    onClose: () => void;
    onConfirm: (user: User) => void;
}

const DeleteUser: FC<DeleteUserProps> = ({
    open,
    user,
    onClose,
    onConfirm,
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
                <Button onClick={onClose} color='primary'>
                    Cancel
                </Button>
                <Button
                    onClick={() => {
                        onConfirm(user);
                        onClose();
                    }}
                    color='error'
                    variant='contained'
                    autoFocus
                >
                    Delete
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default DeleteUser;
import React from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
} from '@mui/material';
import type { Poultry } from '../../types/poultry';

interface DeletePoultryProps {
    open: boolean;
    poultry: Poultry;
    onClose: () => void;
    onConfirm: () => void;
}

const DeletePoultry: React.FC<DeletePoultryProps> = ({
    open,
    poultry,
    onClose,
    onConfirm,
}) => (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogContent>
                <DialogContentText>
                    Are you sure you want to delete the poultry ${poultry.name}? This action cannot be undone.
                </DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={onConfirm} color='error' variant='contained'>
                    Delete
                </Button>
            </DialogActions>
        </Dialog>
    );

export default DeletePoultry;
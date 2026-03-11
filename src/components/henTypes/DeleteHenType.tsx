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
import { useDeleteApiHenTypesId } from '../../api/generated/hen-types/hen-types';
import type { HenType } from '../../api/generated/models';

interface DeleteHenTypeProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    henType: HenType;
}

const DeleteHenType: FC<DeleteHenTypeProps> = ({ open, onClose, onSuccess, henType }): React.ReactElement => {
    const { mutate: deleteHenType, isPending, error } = useDeleteApiHenTypesId();

    const handleDelete = () => {
        if (henType.id) {
            deleteHenType({ id: henType.id }, {
                onSuccess: () => {
                    onSuccess();
                },
            });
        }
    };

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>Delete Hen Type</DialogTitle>
            <DialogContent>
                {error && (
                    <Alert severity='error' sx={{ mb: 2 }}>
                        Failed to delete hen type: {error.message}
                    </Alert>
                )}
                <Typography>
                    Are you sure you want to delete &quot;{henType.name}&quot; (Code: {henType.code})?
                    This action cannot be undone.
                </Typography>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={handleDelete} color='error' variant='contained' disabled={isPending}>
                    {isPending ? 'Deleting...' : 'Delete'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default DeleteHenType;

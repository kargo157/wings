import { type FC } from 'react';
import {
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Button,
    Typography,
    Alert,
    useTheme,
    useMediaQuery,
} from '@mui/material';
import { useDeleteApiRatesId } from '../../api/generated/rates/rates';
import type { Rate } from '../../api/generated/models';
import { format } from 'date-fns';

interface DeleteRateProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    rate: Rate;
}

const DeleteRate: FC<DeleteRateProps> = ({ open, onClose, onSuccess, rate }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const { mutate: deleteRate, isPending, error: apiError } = useDeleteApiRatesId();

    const handleSubmit = () => {
        deleteRate(
            { id: rate.id || 0 },
            {
                onSuccess: () => {
                    onSuccess();
                    onClose();
                },
            },
        );
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth={isMobile ? 'xs' : 'sm'} fullWidth>
            <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600 }}>
                Delete Rate
            </DialogTitle>
            <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                {apiError && (
                    <Alert severity='error' sx={{ mb: 2 }}>
                        Failed to delete rate: {apiError.message}
                    </Alert>
                )}
                <Typography sx={{ mb: 2 }}>
                    Are you sure you want to delete the rate for <strong>{format(new Date(rate.date || new Date()), 'dd MMM yyyy')}</strong>?
                </Typography>
                <Alert severity='warning'>
                    This action cannot be undone.
                </Alert>
            </DialogContent>
            <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
                <Button onClick={onClose} sx={{ width: { xs: '100%', sm: 'auto' } }}>
                    Cancel
                </Button>
                <Button
                    onClick={handleSubmit}
                    variant='contained'
                    color='error'
                    disabled={isPending}
                    sx={{ width: { xs: '100%', sm: 'auto' } }}
                >
                    {isPending ? 'Deleting...' : 'Delete Rate'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default DeleteRate;

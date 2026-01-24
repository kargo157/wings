import { useEffect, useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Box,
} from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import {
    usePostApiHenTypes,
    usePutApiHenTypesId,
    getGetApiHenTypesQueryKey,
} from '../../api/generated/hen-types/hen-types';
import type { HenType, HenTypeInput } from '../../api/generated/models';

interface HenTypeFormProps {
    open: boolean;
    onClose: () => void;
    henType?: HenType | null;
}

const initialFormState: HenTypeInput = {
    code: '',
    name: '',
    description: '',
};

export default function HenTypeForm({ open, onClose, henType }: HenTypeFormProps) {
    const queryClient = useQueryClient();
    const [formData, setFormData] = useState<HenTypeInput>(initialFormState);

    const createMutation = usePostApiHenTypes({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiHenTypesQueryKey() });
                onClose();
                setFormData(initialFormState);
            },
        },
    });

    const updateMutation = usePutApiHenTypesId({
        mutation: {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetApiHenTypesQueryKey() });
                onClose();
                setFormData(initialFormState);
            },
        },
    });

    useEffect(() => {
        if (henType) {
            setFormData({
                code: henType.code || '',
                name: henType.name || '',
                description: henType.description || '',
            });
        } else {
            setFormData(initialFormState);
        }
    }, [henType, open]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (henType?.id) {
            updateMutation.mutate({
                id: henType.id,
                data: formData,
            });
        } else {
            createMutation.mutate({
                data: formData,
            });
        }
    };

    const isSubmitting = createMutation.isPending || updateMutation.isPending;

    return (
        <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
            <form onSubmit={handleSubmit}>
                <DialogTitle>
                    {henType ? 'Edit Hen Type' : 'Add New Hen Type'}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ display: 'grid', gap: 2, py: 2 }}>
                        <TextField
                            required
                            name='code'
                            label='Code'
                            fullWidth
                            value={formData.code}
                            onChange={handleChange}
                            helperText='Unique identifier for the hen type'
                        />
                        <TextField
                            required
                            name='name'
                            label='Name'
                            fullWidth
                            value={formData.name}
                            onChange={handleChange}
                            helperText='Hen breed or type name'
                        />
                        <TextField
                            name='description'
                            label='Description'
                            fullWidth
                            multiline
                            rows={3}
                            value={formData.description || ''}
                            onChange={handleChange}
                            helperText='Additional details about this hen type'
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose} disabled={isSubmitting}>
                        Cancel
                    </Button>
                    <Button
                        type='submit'
                        variant='contained'
                        color='primary'
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Saving...' : henType ? 'Save Changes' : 'Add Hen Type'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}

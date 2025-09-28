import React, { useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Box,
} from '@mui/material';
import type { Poultry } from '../../types/poultry';

interface PoultryFormProps {
    open: boolean;
    poultry: Poultry | null;
    onClose: () => void;
    onSubmit: (poultry: Poultry) => void;
}

const initialFormState: Poultry = {
    code: '',
    name: '',
    location: '',
    owner: '',
    pointOfContactName: '',
    pointOfContactPhone: '',
    phone: '',
    status: 'pending',
};

const PoultryForm: React.FC<PoultryFormProps> = ({
    open,
    poultry,
    onClose,
    onSubmit,
}) => {
    const [formData, setFormData] = React.useState(initialFormState);
    const isEditMode = Boolean(poultry);

    useEffect(() => {
        if (poultry) {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { ...rest } = poultry;
            setFormData(rest);
        } else {
            setFormData(initialFormState);
        }
    }, [poultry]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
        if (!isEditMode) {
            setFormData(initialFormState);
        }
        onClose();
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement> | { target: { name?: string; value: unknown } }) => {
        const { name, value } = e.target;
        if (name) {
            setFormData((prev) => ({
                ...prev,
                [name]: value,
            }));
        }
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth='md'
            fullWidth
        >
            <form onSubmit={handleSubmit}>
                <DialogTitle>
                    {isEditMode ? 'Edit Poultry' : 'Add New Poultry'}
                </DialogTitle>
                <DialogContent>
                    <Box
                        sx={{
                            display: 'grid',
                            gap: 2,
                            py: 2,
                        }}
                    >
                        <TextField
                            required
                            name='code'
                            label='Code'
                            fullWidth
                            value={formData.code}
                            onChange={handleChange}
                            helperText='Required and must be unique'
                        />
                        <TextField
                            required
                            name='name'
                            label='Name'
                            fullWidth
                            value={formData.name}
                            onChange={handleChange}
                        />
                        <TextField
                            required
                            name='location'
                            label='Location'
                            fullWidth
                            value={formData.location}
                            onChange={handleChange}
                        />
                        <TextField
                            required
                            name='owner'
                            label='Owner'
                            fullWidth
                            value={formData.owner}
                            onChange={handleChange}
                        />
                        <TextField
                            required
                            name='pointOfContactName'
                            label='Point of Contact Name'
                            fullWidth
                            value={formData.pointOfContactName}
                            onChange={handleChange}
                        />
                        <TextField
                            required
                            name='pointOfContactPhone'
                            label='Point of Contact Phone'
                            fullWidth
                            value={formData.pointOfContactPhone}
                            onChange={handleChange}
                            type='tel'
                        />
                        <TextField
                            name='phone'
                            label='Phone (Optional)'
                            fullWidth
                            value={formData.phone || ''}
                            onChange={handleChange}
                            type='tel'
                        />
                        <FormControl fullWidth required>
                            <InputLabel id='status-label'>Status</InputLabel>
                            <Select
                                labelId='status-label'
                                name='status'
                                value={formData.status}
                                label='Status'
                                onChange={handleChange}
                            >
                                <MenuItem value='active'>Active</MenuItem>
                                <MenuItem value='inactive'>Inactive</MenuItem>
                                <MenuItem value='suspended'>Suspended</MenuItem>
                                <MenuItem value='pending'>Pending</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button
                        type='submit'
                        variant='contained'
                        color='primary'
                    >
                        {isEditMode ? 'Save Changes' : 'Add Poultry'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default PoultryForm;
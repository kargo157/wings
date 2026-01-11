import { useEffect, useState, type FC } from 'react';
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
    type SelectChangeEvent,
} from '@mui/material';
import type { PoultryFarm, PoultryFarmInput, PoultryFarmInputStatus } from '../../api/generated/models';

interface PoultryFormProps {
    open: boolean;
    poultry: PoultryFarm | null;
    onClose: () => void;
    onSubmit: (poultry: PoultryFarmInput) => void;
}

const initialFormState: PoultryFarmInput = {
    code: '',
    name: '',
    location: '',
    owner: '',
    pointOfContactName: '',
    pointOfContactPhone: '',
    phone: '',
    status: 'active',
};

const PoultryForm: FC<PoultryFormProps> = ({
    open,
    poultry,
    onClose,
    onSubmit,
}) => {
    const [formData, setFormData] = useState<PoultryFarmInput>(initialFormState);
    const isEditMode = Boolean(poultry);

    useEffect(() => {
        if (poultry) {
            setFormData({
                code: poultry.code || '',
                name: poultry.name || '',
                location: poultry.location || '',
                owner: poultry.owner || '',
                pointOfContactName: poultry.pointOfContactName || '',
                pointOfContactPhone: poultry.pointOfContactPhone || '',
                phone: poultry.phone || '',
                status: (poultry.status as PoultryFarmInputStatus) || 'active',
            });
        } else {
            setFormData(initialFormState);
        }
    }, [poultry, open]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
        if (!isEditMode) {
            setFormData(initialFormState);
        }
        onClose();
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSelectChange = (e: SelectChangeEvent) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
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
                            value={formData.location || ''}
                            onChange={handleChange}
                        />
                        <TextField
                            required
                            name='owner'
                            label='Owner'
                            fullWidth
                            value={formData.owner || ''}
                            onChange={handleChange}
                        />
                        <TextField
                            required
                            name='pointOfContactName'
                            label='Point of Contact Name'
                            fullWidth
                            value={formData.pointOfContactName || ''}
                            onChange={handleChange}
                        />
                        <TextField
                            required
                            name='pointOfContactPhone'
                            label='Point of Contact Phone'
                            fullWidth
                            value={formData.pointOfContactPhone || ''}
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
                                value={formData.status || 'active'}
                                label='Status'
                                onChange={handleSelectChange}
                            >
                                <MenuItem value='active'>Active</MenuItem>
                                <MenuItem value='inactive'>Inactive</MenuItem>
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
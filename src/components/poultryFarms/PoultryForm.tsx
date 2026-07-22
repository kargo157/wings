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
    useTheme,
    useMediaQuery,
    type SelectChangeEvent,
} from '@mui/material';
import type { PoultryFarm, PoultryFarmInput } from '../../api/generated/models';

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
    status: 'Active',
};

const PoultryForm: FC<PoultryFormProps> = ({
    open,
    poultry,
    onClose,
    onSubmit,
}) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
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
                status: poultry.status || 'Active',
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
            maxWidth={isMobile ? 'xs' : 'md'}
            fullWidth
        >
            <form onSubmit={handleSubmit}>
                <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600, px: { xs: 2, sm: 3 } }}>
                    {isEditMode ? 'Edit Poultry' : 'Add New Poultry'}
                </DialogTitle>
                <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                    <Box
                        sx={{
                            display: 'grid',
                            gap: 2,
                            py: 2,
                        }}
                    >
                        {!isEditMode && (
                            <TextField
                                name='code'
                                label='Code'
                                fullWidth
                                value={formData.code}
                                onChange={handleChange}
                                helperText='Leave blank to auto-generate (PH001, PH002, …)'
                                size='small'
                            />
                        )}
                        <TextField
                            required
                            name='name'
                            label='Name'
                            fullWidth
                            value={formData.name}
                            onChange={handleChange}
                            size='small'
                        />
                        <TextField
                            required
                            name='location'
                            label='Location'
                            fullWidth
                            value={formData.location || ''}
                            onChange={handleChange}
                            size='small'
                        />
                        <TextField
                            required
                            name='owner'
                            label='Owner'
                            fullWidth
                            value={formData.owner || ''}
                            onChange={handleChange}
                            size='small'
                        />
                        <TextField
                            required
                            name='pointOfContactName'
                            label='Point of Contact Name'
                            fullWidth
                            value={formData.pointOfContactName || ''}
                            onChange={handleChange}
                            size='small'
                        />
                        <TextField
                            required
                            name='pointOfContactPhone'
                            label='Point of Contact Phone'
                            fullWidth
                            value={formData.pointOfContactPhone || ''}
                            onChange={handleChange}
                            type='tel'
                            size='small'
                        />
                        <TextField
                            name='phone'
                            label='Phone (Optional)'
                            fullWidth
                            value={formData.phone || ''}
                            onChange={handleChange}
                            type='tel'
                            size='small'
                        />
                        <FormControl fullWidth required>
                            <InputLabel id='status-label'>Status</InputLabel>
                            <Select
                                labelId='status-label'
                                name='status'
                                value={formData.status || 'active'}
                                label='Status'
                                onChange={handleSelectChange}
                                size='small'
                            >
                                <MenuItem value='Active'>Active</MenuItem>
                                <MenuItem value='Inactive'>Inactive</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
                    <Button onClick={onClose} sx={{ width: { xs: '100%', sm: 'auto' } }}>Cancel</Button>
                    <Button
                        type='submit'
                        variant='contained'
                        color='primary'
                        sx={{ width: { xs: '100%', sm: 'auto' } }}
                    >
                        {isEditMode ? 'Save Changes' : 'Add Poultry'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default PoultryForm;
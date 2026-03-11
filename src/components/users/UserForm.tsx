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
} from '@mui/material';
import type { User, UserInput, UserInputStatus } from '../../api/generated/models';

interface UserFormProps {
    open: boolean;
    user: User | null;
    onClose: () => void;
    onSubmit: (user: UserInput) => void;
    isSubmitting?: boolean;
}

const initialFormState: UserInput = {
    username: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: 'driver',
    status: 'Active',
};

const UserForm: FC<UserFormProps> = ({
    open,
    user,
    onClose,
    onSubmit,
    isSubmitting = false,
}) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [formData, setFormData] = useState(initialFormState);
    const isEditMode = Boolean(user);

    useEffect(() => {
        if (user) {
            setFormData({
                username: user.username || '',
                firstName: user.firstName || '',
                lastName: user.lastName || '',
                email: user.email || '',
                phone: user.phone || '',
                role: user.role || 'driver',
                status: user.status as UserInputStatus || 'Active',
            });
        } else {
            setFormData(initialFormState);
        }
    }, [user]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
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
            maxWidth={isMobile ? 'xs' : 'sm'}
            fullWidth
        >
            <form onSubmit={handleSubmit}>
                <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600, px: { xs: 2, sm: 3 } }}>
                    {isEditMode ? 'Edit User' : 'Add New User'}
                </DialogTitle>
                <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                    <Box
                        sx={{
                            display: 'grid',
                            gap: 2,
                            py: 2,
                        }}
                    >
                        <TextField
                            required
                            name='username'
                            label='Username'
                            fullWidth
                            value={formData.username}
                            onChange={handleChange}
                            helperText='Required and must be unique'
                            size='small'
                        />
                        <TextField
                            required
                            name='firstName'
                            label='First Name'
                            fullWidth
                            value={formData.firstName}
                            onChange={handleChange}
                            size='small'
                        />
                        <TextField
                            required
                            name='lastName'
                            label='Last Name'
                            fullWidth
                            value={formData.lastName}
                            onChange={handleChange}
                            size='small'
                        />
                        <TextField
                            required
                            name='email'
                            label='Email'
                            type='email'
                            fullWidth
                            value={formData.email}
                            onChange={handleChange}
                            inputProps={{
                                pattern: '[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}$',
                            }}
                            helperText='Enter a valid email address'
                            size='small'
                        />
                        <TextField
                            required
                            name='phone'
                            label='Phone'
                            fullWidth
                            value={formData.phone || ''}
                            onChange={handleChange}
                            type='tel'
                            size='small'
                        />
                        <FormControl fullWidth required>
                            <InputLabel id='role-label'>Role</InputLabel>
                            <Select
                                labelId='role-label'
                                name='role'
                                value={formData.role}
                                label='Role'
                                onChange={handleChange}
                                size='small'
                            >
                                <MenuItem value='admin'>Admin</MenuItem>
                                <MenuItem value='manager'>Manager</MenuItem>
                                <MenuItem value='driver'>Driver</MenuItem>
                                <MenuItem value='user'>User</MenuItem>
                            </Select>
                        </FormControl>
                        <FormControl fullWidth required>
                            <InputLabel id='status-label'>Status</InputLabel>
                            <Select
                                labelId='status-label'
                                name='status'
                                value={formData.status || 'Active'}
                                label='Status'
                                onChange={handleChange}
                                size='small'
                            >
                                <MenuItem value='Active'>Active</MenuItem>
                                <MenuItem value='Inactive'>Inactive</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
                    <Button onClick={onClose} disabled={isSubmitting} sx={{ width: { xs: '100%', sm: 'auto' } }}>Cancel</Button>
                    <Button
                        type='submit'
                        variant='contained'
                        color='primary'
                        disabled={isSubmitting}
                        sx={{ width: { xs: '100%', sm: 'auto' } }}
                    >
                        {isSubmitting ? 'Saving...' : isEditMode ? 'Save Changes' : 'Add User'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default UserForm;
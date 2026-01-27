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
            maxWidth='sm'
            fullWidth
        >
            <form onSubmit={handleSubmit}>
                <DialogTitle>
                    {isEditMode ? 'Edit User' : 'Add New User'}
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
                            name='username'
                            label='Username'
                            fullWidth
                            value={formData.username}
                            onChange={handleChange}
                            helperText='Required and must be unique'
                        />
                        <TextField
                            required
                            name='firstName'
                            label='First Name'
                            fullWidth
                            value={formData.firstName}
                            onChange={handleChange}
                        />
                        <TextField
                            required
                            name='lastName'
                            label='Last Name'
                            fullWidth
                            value={formData.lastName}
                            onChange={handleChange}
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
                        />
                        <TextField
                            required
                            name='phone'
                            label='Phone'
                            fullWidth
                            value={formData.phone || ''}
                            onChange={handleChange}
                            type='tel'
                        />
                        <FormControl fullWidth required>
                            <InputLabel id='role-label'>Role</InputLabel>
                            <Select
                                labelId='role-label'
                                name='role'
                                value={formData.role}
                                label='Role'
                                onChange={handleChange}
                            >
                                <MenuItem value='admin'>Admin</MenuItem>
                                <MenuItem value='manager'>Manager</MenuItem>
                                <MenuItem value='driver'>Driver</MenuItem>
                                <MenuItem value='user'>User</MenuItem>
                                <MenuItem value='handler'>Handler</MenuItem>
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
                            >
                                <MenuItem value='Active'>Active</MenuItem>
                                <MenuItem value='Inactive'>Inactive</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose} disabled={isSubmitting}>Cancel</Button>
                    <Button
                        type='submit'
                        variant='contained'
                        color='primary'
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Saving...' : isEditMode ? 'Save Changes' : 'Add User'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default UserForm;
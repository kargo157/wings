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
import type { User } from '../../mock/userMock';

interface UserFormProps {
    open: boolean;
    user: User | null;
    onClose: () => void;
    onSubmit: (user: Omit<User, 'fullName'>) => void;
}

const initialFormState: Omit<User, 'fullName'> = {
    username: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: 'driver',
    status: 'pending',
};

const UserForm: FC<UserFormProps> = ({
    open,
    user,
    onClose,
    onSubmit,
}) => {
    const [formData, setFormData] = useState(initialFormState);
    const isEditMode = Boolean(user);

    useEffect(() => {
        if (user) {
            const { fullName: __, ...rest } = user; // eslint-disable-line @typescript-eslint/no-unused-vars
            setFormData(rest);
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
                                <MenuItem value='maintainer'>Maintainer</MenuItem>
                                <MenuItem value='driver'>Driver</MenuItem>
                            </Select>
                        </FormControl>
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
                        {isEditMode ? 'Save Changes' : 'Add User'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default UserForm;
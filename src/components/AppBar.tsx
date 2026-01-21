import { useState } from 'react';
import {
    AppBar as MuiAppBar,
    Box,
    Toolbar,
    Typography,
    Button,
    IconButton,
    Menu,
    MenuItem,
    Avatar,
} from '@mui/material';
import { Link } from 'react-router-dom';
import Settings from '@mui/icons-material/Settings';

import { useGetApiUsersId } from '../api/generated/users/users';

export default function AppBar() {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    // Fetch user with ID 1 as a placeholder for current authenticated user
    const { data: userData } = useGetApiUsersId(1, { query: { retry: false } });

    const currentUser = {
        name: userData?.data?.fullName || userData?.data?.username || 'Guest',
        avatar: '',
    };

    const handleSettingsClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        // Add your logout logic here
        handleClose();
    };

    return (
        <MuiAppBar position='static'>
            <Toolbar>
                {/* Brand */}
                <Typography
                    variant='h6'
                    component={Link}
                    to='/'
                    sx={{
                        textDecoration: 'none',
                        color: 'inherit',
                        flexGrow: 0,
                        mr: 4,
                    }}
                >
                    WINGS
                </Typography>

                {/* Navigation Links */}
                <Box sx={{ flexGrow: 1 }}>
                    <Button
                        color='inherit'
                        component={Link}
                        to='/users'
                        sx={{ mr: 2 }}
                    >
                        Users
                    </Button>
                    <Button
                        color='inherit'
                        component={Link}
                        to='/poultry'
                        sx={{ mr: 2 }}
                    >
                        Poultry
                    </Button>
                    <Button
                        color='inherit'
                        component={Link}
                        to='/shops'
                        sx={{ mr: 2 }}
                    >
                        Shops
                    </Button>
                    <Button
                        color='inherit'
                        component={Link}
                        to='/vehicles'
                        sx={{ mr: 2 }}
                    >
                        Vehicles
                    </Button>
                    <Button
                        color='inherit'
                        component={Link}
                        to='/poultryorders'
                        sx={{ mr: 2 }}
                    >
                        Poultry Orders
                    </Button>
                    <Button
                        color='inherit'
                        component={Link}
                        to='/shoporders'
                        sx={{ mr: 2 }}
                    >
                        Shop Orders
                    </Button>
                    <Button
                        color='inherit'
                        component={Link}
                        to='/delivery'
                    >
                        Delivery
                    </Button>
                </Box>

                {/* User Info and Settings */}
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant='body1' sx={{ mr: 2 }}>
                        {currentUser.name}
                    </Typography>
                    {currentUser.avatar ? (
                        <Avatar
                            src={currentUser.avatar}
                            sx={{ width: 32, height: 32, mr: 2 }}
                        />
                    ) : (
                        <Avatar sx={{ width: 32, height: 32, mr: 2 }}>
                            {currentUser.name.charAt(0)}
                        </Avatar>
                    )}
                    <IconButton
                        color='inherit'
                        onClick={handleSettingsClick}
                        aria-controls={open ? 'settings-menu' : undefined}
                        aria-haspopup='true'
                        aria-expanded={open ? 'true' : undefined}
                    >
                        <Settings />
                    </IconButton>
                </Box>

                {/* Settings Menu */}
                <Menu
                    id='settings-menu'
                    anchorEl={anchorEl}
                    open={open}
                    onClose={handleClose}
                    MenuListProps={{
                        'aria-labelledby': 'settings-button',
                    }}
                    anchorOrigin={{
                        vertical: 'bottom',
                        horizontal: 'right',
                    }}
                    transformOrigin={{
                        vertical: 'top',
                        horizontal: 'right',
                    }}
                >
                    <MenuItem onClick={handleClose}>Profile</MenuItem>
                    <MenuItem onClick={handleLogout}>Logout</MenuItem>
                </Menu>
            </Toolbar>
        </MuiAppBar>
    );
}

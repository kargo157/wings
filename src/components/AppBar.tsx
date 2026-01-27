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
    ListItemIcon,
    ListItemText,
    useTheme,
} from '@mui/material';
import { Link } from 'react-router-dom';
import MenuIcon from '@mui/icons-material/Menu';
import PeopleIcon from '@mui/icons-material/People';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import EggIcon from '@mui/icons-material/Egg';
import StoreIcon from '@mui/icons-material/Store';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import RouteIcon from '@mui/icons-material/Route';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import AssessmentIcon from '@mui/icons-material/Assessment';

import { useGetApiUsersId } from '../api/generated/users/users';
import { useColorMode } from '../context/ColorModeContext';

export default function AppBar() {
    const theme = useTheme();
    const { toggleColorMode } = useColorMode();
    const [settingsAnchorEl, setSettingsAnchorEl] = useState<null | HTMLElement>(null);
    const [configAnchorEl, setConfigAnchorEl] = useState<null | HTMLElement>(null);
    const settingsOpen = Boolean(settingsAnchorEl);
    const configOpen = Boolean(configAnchorEl);

    // Fetch user with ID 1 as a placeholder for current authenticated user
    const { data: userData } = useGetApiUsersId(1, { query: { retry: false } });

    const currentUser = {
        name: userData?.data?.fullName || userData?.data?.username || 'Guest',
        avatar: '',
    };

    const handleSettingsClick = (event: React.MouseEvent<HTMLElement>) => {
        setSettingsAnchorEl(event.currentTarget);
    };

    const handleConfigClick = (event: React.MouseEvent<HTMLElement>) => {
        setConfigAnchorEl(event.currentTarget);
    };

    const handleSettingsClose = () => {
        setSettingsAnchorEl(null);
    };

    const handleConfigClose = () => {
        setConfigAnchorEl(null);
    };

    const handleLogout = () => {
        // Add your logout logic here
        handleSettingsClose();
    };

    return (
        <MuiAppBar position='static'>
            <Toolbar>

                {/* Configuration Menu Icon */}
                <IconButton
                    color='inherit'
                    onClick={handleConfigClick}
                    aria-controls={configOpen ? 'config-menu' : undefined}
                    aria-haspopup='true'
                    aria-expanded={configOpen ? 'true' : undefined}
                    sx={{ mr: 2 }}
                >
                    <MenuIcon />
                </IconButton>

                {/* Configuration Menu */}
                <Menu
                    id='config-menu'
                    anchorEl={configAnchorEl}
                    open={configOpen}
                    onClose={handleConfigClose}
                    MenuListProps={{
                        'aria-labelledby': 'config-button',
                    }}
                    anchorOrigin={{
                        vertical: 'bottom',
                        horizontal: 'left',
                    }}
                    transformOrigin={{
                        vertical: 'top',
                        horizontal: 'left',
                    }}
                >
                    <MenuItem
                        component={Link}
                        to='/users'
                        onClick={handleConfigClose}
                    >
                        <ListItemIcon>
                            <PeopleIcon fontSize='small' />
                        </ListItemIcon>
                        <ListItemText>Users</ListItemText>
                    </MenuItem>
                    <MenuItem
                        component={Link}
                        to='/vehicles'
                        onClick={handleConfigClose}
                    >
                        <ListItemIcon>
                            <DirectionsCarIcon fontSize='small' />
                        </ListItemIcon>
                        <ListItemText>Vehicles</ListItemText>
                    </MenuItem>
                    <MenuItem
                        component={Link}
                        to='/poultry'
                        onClick={handleConfigClose}
                    >
                        <ListItemIcon>
                            <EggIcon fontSize='small' />
                        </ListItemIcon>
                        <ListItemText>Poultry</ListItemText>
                    </MenuItem>
                    <MenuItem
                        component={Link}
                        to='/shops'
                        onClick={handleConfigClose}
                    >
                        <ListItemIcon>
                            <StoreIcon fontSize='small' />
                        </ListItemIcon>
                        <ListItemText>Shops</ListItemText>
                    </MenuItem>
                    <MenuItem
                        component={Link}
                        to='/hen-types'
                        onClick={handleConfigClose}
                    >
                        <ListItemIcon>
                            <EggIcon fontSize='small' />
                        </ListItemIcon>
                        <ListItemText>Hen Types</ListItemText>
                    </MenuItem>
                </Menu>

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
                        to='/poultryorders'
                        sx={{ mr: 2 }}
                        startIcon={<EggIcon />}
                    >
                        Poultry Orders
                    </Button>
                    <Button
                        color='inherit'
                        component={Link}
                        to='/shoporders'
                        sx={{ mr: 2 }}
                        startIcon={<ShoppingCartIcon />}
                    >
                        Shop Orders
                    </Button>
                    <Button
                        color='inherit'
                        component={Link}
                        to='/delivery'
                        sx={{ mr: 2 }}
                        startIcon={<LocalShippingIcon />}
                    >
                        Deliveries
                    </Button>
                    <Button
                        color='inherit'
                        component={Link}
                        to='/delivery-line-items'
                        sx={{ mr: 2 }}
                        startIcon={<RouteIcon />}
                    >
                        Delivery Stops
                    </Button>
                    <Button
                        color='inherit'
                        component={Link}
                        to='/reports'
                        startIcon={<AssessmentIcon />}
                    >
                        Reports
                    </Button>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant='body1' sx={{ mr: 2 }}>
                        {currentUser.name}
                    </Typography>
                    <IconButton
                        onClick={handleSettingsClick}
                        size='small'
                        sx={{ mr: 2 }}
                        aria-controls={settingsOpen ? 'settings-menu' : undefined}
                        aria-haspopup='true'
                        aria-expanded={settingsOpen ? 'true' : undefined}
                    >
                        {currentUser.avatar ? (
                            <Avatar
                                src={currentUser.avatar}
                                sx={{ width: 32, height: 32 }}
                            />
                        ) : (
                            <Avatar sx={{ width: 32, height: 32 }}>
                                {currentUser.name.charAt(0)}
                            </Avatar>
                        )}
                    </IconButton>
                    {/* Theme Toggle & User Info */}
                    <IconButton sx={{ mr: 2 }} onClick={toggleColorMode} color='inherit'>
                        {theme.palette.mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
                    </IconButton>
                </Box>

                {/* Settings Menu */}
                <Menu
                    id='settings-menu'
                    anchorEl={settingsAnchorEl}
                    open={settingsOpen}
                    onClose={handleSettingsClose}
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
                    <MenuItem onClick={handleSettingsClose}>Profile</MenuItem>
                    <MenuItem onClick={handleLogout}>Logout</MenuItem>
                </Menu>
            </Toolbar>
        </MuiAppBar>
    );
}

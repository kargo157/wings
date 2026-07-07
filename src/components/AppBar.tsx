import { useMemo, useState, type ReactNode } from 'react';
import {
    AppBar as MuiAppBar,
    Avatar,
    BottomNavigation,
    BottomNavigationAction,
    Box,
    Drawer,
    IconButton,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Paper,
    Toolbar,
    Tooltip,
    Typography,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import MenuIcon from '@mui/icons-material/Menu';
import PeopleIcon from '@mui/icons-material/People';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import EggIcon from '@mui/icons-material/Egg';
import StoreIcon from '@mui/icons-material/Store';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import EggAltIcon from '@mui/icons-material/EggAlt';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PaymentsIcon from '@mui/icons-material/Payments';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import MoneyOffIcon from '@mui/icons-material/MoneyOff';
import AssessmentIcon from '@mui/icons-material/Assessment';
import CategoryIcon from '@mui/icons-material/Category';
import PriceCheckIcon from '@mui/icons-material/PriceCheck';
import DashboardIcon from '@mui/icons-material/Dashboard';

import { useGetApiUsersId } from '../api/generated/users/users';
import { useColorMode } from '../context/ColorModeContext';
import { useAuth } from '../context/AuthContext';

type NavItem = {
    label: string;
    path: string;
    icon: ReactNode;
};

const primaryNav: NavItem[] = [
    { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
    { label: 'Shop Orders', path: '/shoporders', icon: <ReceiptLongIcon /> },
    { label: 'Poultry Orders', path: '/poultryorders', icon: <EggAltIcon /> },
    { label: 'Poultry Stats', path: '/poultry-stats', icon: <AssessmentIcon /> },
    { label: 'Delivery', path: '/delivery', icon: <LocalShippingIcon /> },
    { label: 'Collections', path: '/collections', icon: <PaymentsIcon /> },
    { label: 'Expenses', path: '/delivery-expenses', icon: <MoneyOffIcon /> },
    { label: 'Reports', path: '/reports', icon: <AssessmentIcon /> },
];

const configNav: NavItem[] = [
    { label: 'Users', path: '/users', icon: <PeopleIcon /> },
    { label: 'Vehicles', path: '/vehicles', icon: <DirectionsCarIcon /> },
    { label: 'Poultry', path: '/poultry', icon: <EggIcon /> },
    { label: 'Shops', path: '/shops', icon: <StoreIcon /> },
    { label: 'Delivery Routes', path: '/delivery-routes', icon: <LocalShippingIcon /> },
    { label: 'Hen Types', path: '/hen-types', icon: <CategoryIcon /> },
    { label: 'Rates', path: '/rates', icon: <PriceCheckIcon /> },
];

const headerNav: NavItem[] = [
    { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
    { label: 'Shop Orders', path: '/shoporders', icon: <ReceiptLongIcon /> },
    { label: 'Poultry Orders', path: '/poultryorders', icon: <EggAltIcon /> },
    { label: 'Delivery', path: '/delivery', icon: <LocalShippingIcon /> },
    { label: 'Collections', path: '/collections', icon: <PaymentsIcon /> },
];

export default function AppBar() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const { toggleColorMode } = useColorMode();
    const { userId } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const [drawerOpen, setDrawerOpen] = useState(false);
    const [settingsAnchorEl, setSettingsAnchorEl] = useState<null | HTMLElement>(null);

    const settingsOpen = Boolean(settingsAnchorEl);

    const { data: userData } = useGetApiUsersId(parseInt(userId), { query: { retry: false } });

    const currentUser = {
        name: userData?.data?.fullName || 'Guest',
        avatar: '',
    };

    const isActive = (path: string) =>
        location.pathname === path || location.pathname.startsWith(path + '/');

    const activePrimaryPath = useMemo(
        () => primaryNav.find((item) => isActive(item.path))?.path || primaryNav[0].path,
        [location.pathname],
    );
    const goTo = (path: string) => {
        navigate(path);
        setDrawerOpen(false);
    };

    return (
        <>
            <MuiAppBar
                position='sticky'
                color='default'
                elevation={0}
                className='glass-panel'
                sx={{
                    top: 0,
                    zIndex: (theme) => theme.zIndex.drawer + 1,
                    background: theme.palette.mode === 'dark' 
                        ? 'rgba(15, 23, 42, 0.75) !important' 
                        : 'rgba(255, 255, 255, 0.75) !important',
                }}
            >
                <Toolbar
                    sx={{
                        minHeight: { xs: 64, md: 80 },
                        px: { xs: 2, sm: 3, md: 4 },
                        gap: 1.5,
                    }}
                >
                    <IconButton
                        color='inherit'
                        onClick={() => setDrawerOpen(true)}
                        aria-label='Open navigation'
                        sx={{ ml: -1, mr: 1 }}
                    >
                        <MenuIcon />
                    </IconButton>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mr: 4 }}>
                        <Avatar
                            sx={{
                                bgcolor: 'primary.main',
                                width: 32,
                                height: 32,
                                background: 'linear-gradient(135deg, #6366F1 0%, #A855F7 100%)',
                                boxShadow: '0 0 20px rgba(99, 102, 241, 0.4)',
                            }}
                        >
                            <EggAltIcon sx={{ fontSize: 18 }} />
                        </Avatar>
                        <Typography
                            variant='h5'
                            component={Link}
                            to='/shoporders'
                            className='gradient-text'
                            sx={{
                                textDecoration: 'none',
                                fontWeight: 900,
                                letterSpacing: '-0.02em',
                                display: { xs: 'none', sm: 'block' },
                            }}
                        >
                            WINGS
                        </Typography>
                    </Box>

                    {!isMobile && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexGrow: 1 }}>
                            {headerNav.map((item) => {
                                const active = isActive(item.path);
                                return (
                                    <ListItemButton
                                        key={item.path}
                                        onClick={() => goTo(item.path)}
                                        selected={active}
                                        sx={{
                                            width: 'auto',
                                            borderRadius: '12px',
                                            px: 2,
                                            py: 0.8,
                                            mx: 0.5,
                                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                            color: active ? 'primary.main' : 'text.secondary',
                                            '&.Mui-selected': {
                                                backgroundColor: theme.palette.mode === 'dark' 
                                                    ? 'rgba(99, 102, 241, 0.12)' 
                                                    : 'rgba(79, 70, 229, 0.08)',
                                                color: 'primary.main',
                                                '&:hover': {
                                                    backgroundColor: theme.palette.mode === 'dark' 
                                                        ? 'rgba(99, 102, 241, 0.2)' 
                                                        : 'rgba(79, 70, 229, 0.12)',
                                                },
                                            },
                                            '&:hover': {
                                                backgroundColor: theme.palette.mode === 'dark' 
                                                    ? 'rgba(255, 255, 255, 0.03)' 
                                                    : 'rgba(0, 0, 0, 0.03)',
                                                transform: 'translateY(-1px)',
                                            },
                                        }}
                                    >
                                        <ListItemText
                                            primary={item.label}
                                            slotProps={{
                                                primary: {
                                                    variant: 'body2',
                                                    sx: {
                                                        fontWeight: active ? 700 : 500,
                                                        letterSpacing: '0.01em',
                                                    },
                                                },
                                            }}
                                        />
                                    </ListItemButton>
                                );
                            })}
                        </Box>
                    )}

                    <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        {!isMobile && (
                            <Typography variant='body2' sx={{ mr: 1, color: 'text.secondary' }}>
                                {currentUser.name}
                            </Typography>
                        )}

                        <Tooltip title='Toggle theme'>
                            <IconButton onClick={toggleColorMode} color='inherit'>
                                {theme.palette.mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
                            </IconButton>
                        </Tooltip>

                        <IconButton
                            onClick={(event) => setSettingsAnchorEl(event.currentTarget)}
                            size='small'
                            aria-controls={settingsOpen ? 'settings-menu' : undefined}
                            aria-haspopup='true'
                            aria-expanded={settingsOpen ? 'true' : undefined}
                        >
                            {currentUser.avatar ? (
                                <Avatar src={currentUser.avatar} sx={{ width: 32, height: 32 }} />
                            ) : (
                                <Avatar sx={{ width: 32, height: 32 }}>
                                    {currentUser.name.charAt(0)}
                                </Avatar>
                            )}
                        </IconButton>
                    </Box>
                </Toolbar>
            </MuiAppBar>

            <Drawer
                anchor='left'
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                PaperProps={{ sx: { width: 300 } }}
            >
                <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
                    <Typography variant='subtitle1' sx={{ fontWeight: 800 }}>
                        Wings Console
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                        Mobile-ready operations hub
                    </Typography>
                </Box>

                <List subheader={<Typography sx={{ px: 2, pt: 1.5, pb: 0.5, fontSize: 12, color: 'text.secondary' }}>Operations</Typography>}>
                    {primaryNav.map((item) => (
                        <ListItemButton
                            key={item.path}
                            selected={isActive(item.path)}
                            onClick={() => goTo(item.path)}
                            sx={{ py: 1.1 }}
                        >
                            <ListItemIcon>{item.icon}</ListItemIcon>
                            <ListItemText primary={item.label} />
                            <KeyboardArrowRightIcon fontSize='small' color='disabled' />
                        </ListItemButton>
                    ))}
                </List>

                <List
                    subheader={
                        <Typography sx={{ px: 2, pt: 2, pb: 0.5, fontSize: 12, color: 'text.secondary' }}>
                            Configuration
                        </Typography>
                    }
                >
                    {configNav.map((item) => (
                        <ListItemButton
                            key={item.path}
                            selected={isActive(item.path)}
                            onClick={() => goTo(item.path)}
                            sx={{ py: 1.1 }}
                        >
                            <ListItemIcon>{item.icon}</ListItemIcon>
                            <ListItemText primary={item.label} />
                        </ListItemButton>
                    ))}
                </List>

                <Box sx={{ mt: 'auto', p: 2 }}>
                    <ListItemButton
                        onClick={toggleColorMode}
                        sx={{ borderRadius: 2, border: `1px solid ${theme.palette.divider}` }}
                    >
                        <ListItemIcon>
                            {theme.palette.mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
                        </ListItemIcon>
                        <ListItemText
                            primary={`Switch to ${theme.palette.mode === 'dark' ? 'Light' : 'Dark'} Mode`}
                        />
                    </ListItemButton>
                </Box>
            </Drawer>

            <Menu
                id='settings-menu'
                anchorEl={settingsAnchorEl}
                open={settingsOpen}
                onClose={() => setSettingsAnchorEl(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <MenuItem onClick={() => setSettingsAnchorEl(null)}>Profile</MenuItem>
                <MenuItem onClick={() => setSettingsAnchorEl(null)}>Logout</MenuItem>
            </Menu>

            {isMobile && (
                <Paper
                    elevation={8}
                    sx={{
                        position: 'fixed',
                        left: 8,
                        right: 8,
                        bottom: 8,
                        borderRadius: 3,
                        overflow: 'hidden',
                        zIndex: (zIndexTheme) => zIndexTheme.zIndex.appBar,
                    }}
                >
                    <BottomNavigation
                        showLabels
                        value={activePrimaryPath}
                        onChange={(_, value: string) => goTo(value)}
                    >
                        {primaryNav.map((item) => (
                            <BottomNavigationAction
                                key={item.path}
                                value={item.path}
                                label={item.label}
                                icon={item.icon}
                            />
                        ))}
                    </BottomNavigation>
                </Paper>
            )}
        </>
    );
}

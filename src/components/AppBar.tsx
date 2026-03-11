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
import RouteIcon from '@mui/icons-material/Route';
import PaymentsIcon from '@mui/icons-material/Payments';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import MoneyOffIcon from '@mui/icons-material/MoneyOff';
import AssessmentIcon from '@mui/icons-material/Assessment';
import CategoryIcon from '@mui/icons-material/Category';

import { useGetApiUsersId } from '../api/generated/users/users';
import { useColorMode } from '../context/ColorModeContext';

type NavItem = {
    label: string;
    path: string;
    icon: ReactNode;
};

const primaryNav: NavItem[] = [
    { label: 'Shop Orders', path: '/shoporders', icon: <ReceiptLongIcon /> },
    { label: 'Poultry Orders', path: '/poultryorders', icon: <EggAltIcon /> },
    { label: 'Poultry Stats', path: '/poultry-stats', icon: <AssessmentIcon /> },
    { label: 'Routes', path: '/delivery-routes', icon: <RouteIcon /> },
    { label: 'Delivery', path: '/delivery', icon: <LocalShippingIcon /> },
    { label: 'Collections', path: '/collections', icon: <PaymentsIcon /> },
    { label: 'Expenses', path: '/delivery-expenses', icon: <MoneyOffIcon /> },
];

const configNav: NavItem[] = [
    { label: 'Users', path: '/users', icon: <PeopleIcon /> },
    { label: 'Vehicles', path: '/vehicles', icon: <DirectionsCarIcon /> },
    { label: 'Poultry', path: '/poultry', icon: <EggIcon /> },
    { label: 'Shops', path: '/shops', icon: <StoreIcon /> },
    { label: 'Hen Types', path: '/hen-types', icon: <CategoryIcon /> },
];

const headerNav: NavItem[] = [
    { label: 'Shop Orders', path: '/shoporders', icon: <ReceiptLongIcon /> },
    { label: 'Poultry Orders', path: '/poultryorders', icon: <EggAltIcon /> },
    { label: 'Routes', path: '/delivery-routes', icon: <RouteIcon /> },
    { label: 'Delivery', path: '/delivery', icon: <LocalShippingIcon /> },
    { label: 'Collections', path: '/collections', icon: <PaymentsIcon /> },
];

export default function AppBar() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const { toggleColorMode } = useColorMode();
    const location = useLocation();
    const navigate = useNavigate();

    const [drawerOpen, setDrawerOpen] = useState(false);
    const [settingsAnchorEl, setSettingsAnchorEl] = useState<null | HTMLElement>(null);

    const settingsOpen = Boolean(settingsAnchorEl);

    const { data: userData } = useGetApiUsersId(1, { query: { retry: false } });

    const currentUser = {
        name: userData?.data?.fullName || userData?.data?.username || 'Guest',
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
                sx={{
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    backdropFilter: 'blur(8px)',
                    backgroundColor: theme.palette.background.paper,
                }}
            >
                <Toolbar
                    sx={{
                        minHeight: { xs: 64, md: 72 },
                        px: { xs: 1, sm: 2, md: 3 },
                        gap: 1,
                    }}
                >
                    <IconButton
                        color='inherit'
                        onClick={() => setDrawerOpen(true)}
                        aria-label='Open navigation'
                    >
                        <MenuIcon />
                    </IconButton>

                    <Typography
                        variant='h6'
                        component={Link}
                        to='/shoporders'
                        sx={{
                            textDecoration: 'none',
                            color: 'text.primary',
                            fontWeight: 800,
                            letterSpacing: '0.03em',
                            mr: { xs: 0, md: 2 },
                        }}
                    >
                        WINGS
                    </Typography>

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
                                            borderRadius: 2,
                                            px: 1.5,
                                            py: 0.5,
                                        }}
                                    >
                                        <ListItemText
                                            primary={item.label}
                                            slotProps={{
                                                primary: {
                                                    variant: 'body2',
                                                    fontWeight: active ? 700 : 500,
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

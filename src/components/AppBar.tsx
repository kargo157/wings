import { useMemo, useState } from 'react';
import {
    AppBar as MuiAppBar,
    Avatar,
    BottomNavigation,
    BottomNavigationAction,
    Box,
    Button,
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
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import EggAltIcon from '@mui/icons-material/EggAlt';

import { useGetApiUsersId } from '../api/generated/users/users';
import { useColorMode } from '../context/ColorModeContext';
import { useAuth } from '../context/AuthContext';
import { mobilePrimaryNav, navGroups } from '../config/navigation';

const MORE_VALUE = '__more__';

export default function AppBar() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const { toggleColorMode } = useColorMode();
    const { userId } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const [moreOpen, setMoreOpen] = useState(false);
    const [settingsAnchorEl, setSettingsAnchorEl] = useState<null | HTMLElement>(null);

    const settingsOpen = Boolean(settingsAnchorEl);

    const { data: userData } = useGetApiUsersId(parseInt(userId), { query: { retry: false } });

    const currentUser = {
        name: userData?.data?.fullName || 'Guest',
        avatar: '',
    };

    const isActive = (path: string) =>
        location.pathname === path || location.pathname.startsWith(path + '/');

    const isOnPrimaryTab = useMemo(
        () => mobilePrimaryNav.some((item) => isActive(item.path)),
        [location.pathname],
    );
    const activeBottomValue = useMemo(() => {
        if (!isOnPrimaryTab) { return MORE_VALUE; }
        return mobilePrimaryNav.find((item) => isActive(item.path))?.path || mobilePrimaryNav[0].path;
    }, [location.pathname, isOnPrimaryTab]);

    const goTo = (path: string) => {
        navigate(path);
        setMoreOpen(false);
    };

    const handleBottomNavChange = (_: React.SyntheticEvent, value: string) => {
        if (value === MORE_VALUE) {
            setMoreOpen(true);
        } else {
            goTo(value);
        }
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
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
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
                        <Box sx={{ display: 'flex', gap: 0.5, ml: 3 }}>
                            {mobilePrimaryNav.map((item) => (
                                <Button
                                    key={item.path}
                                    component={Link}
                                    to={item.path}
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 0.75,
                                        px: 1.5,
                                        py: 0.75,
                                        fontSize: '0.875rem',
                                        fontWeight: isActive(item.path) ? 700 : 500,
                                        color: isActive(item.path) ? 'primary.main' : 'text.primary',
                                        borderBottom: isActive(item.path) ? '2px solid' : 'none',
                                        borderColor: 'primary.main',
                                        transition: 'all 200ms ease',
                                        '&:hover': {
                                            color: 'primary.main',
                                        },
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        {item.icon}
                                    </Box>
                                    {item.label}
                                </Button>
                            ))}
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
                <>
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
                            value={activeBottomValue}
                            onChange={handleBottomNavChange}
                        >
                            {mobilePrimaryNav.map((item) => (
                                <BottomNavigationAction
                                    key={item.path}
                                    value={item.path}
                                    label={item.label}
                                    icon={item.icon}
                                />
                            ))}
                            <BottomNavigationAction
                                value={MORE_VALUE}
                                label='More'
                                icon={<MoreHorizIcon />}
                                aria-label='More pages'
                            />
                        </BottomNavigation>
                    </Paper>

                    <Drawer
                        anchor='bottom'
                        open={moreOpen}
                        onClose={() => setMoreOpen(false)}
                        PaperProps={{
                            sx: {
                                borderTopLeftRadius: 20,
                                borderTopRightRadius: 20,
                                maxHeight: '75vh',
                                pb: 2,
                            },
                        }}
                    >
                        <Box sx={{ width: 40, height: 4, borderRadius: 2, bgcolor: 'divider', mx: 'auto', mt: 1.5, mb: 1 }} />
                        <Box sx={{ px: 2, pb: 1 }}>
                            <Typography variant='subtitle1' sx={{ fontWeight: 800 }}>
                                All Pages
                            </Typography>
                        </Box>

                        {navGroups.map((group) => (
                            <List
                                key={group.title}
                                subheader={
                                    <Typography sx={{ px: 2, pt: 1, pb: 0.5, fontSize: 12, color: 'text.secondary' }}>
                                        {group.title}
                                    </Typography>
                                }
                            >
                                {group.items.map((item) => (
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
                        ))}
                    </Drawer>
                </>
            )}
        </>
    );
}

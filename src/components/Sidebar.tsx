import {
    Box,
    Drawer,
    IconButton,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Tooltip,
    Typography,
    useTheme,
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { navGroups } from '../config/navigation';
import { SIDEBAR_WIDTH_COLLAPSED, SIDEBAR_WIDTH_EXPANDED, useSidebar } from '../context/SidebarContext';

const TOP_BAR_HEIGHT = 80;

export default function Sidebar() {
    const theme = useTheme();
    const location = useLocation();
    const navigate = useNavigate();
    const { collapsed, toggleCollapsed } = useSidebar();

    const isActive = (path: string) =>
        location.pathname === path || location.pathname.startsWith(path + '/');

    const width = collapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_EXPANDED;

    return (
        <Drawer
            variant='permanent'
            anchor='left'
            sx={{
                display: { xs: 'none', md: 'block' },
                width,
                flexShrink: 0,
                transition: theme.transitions.create('width', {
                    easing: theme.transitions.easing.sharp,
                    duration: 200,
                }),
                '& .MuiDrawer-paper': {
                    width,
                    boxSizing: 'border-box',
                    top: TOP_BAR_HEIGHT,
                    height: `calc(100% - ${TOP_BAR_HEIGHT}px)`,
                    border: 'none',
                    borderRight: `1px solid ${theme.palette.divider}`,
                    backgroundColor: theme.palette.mode === 'dark'
                        ? 'rgba(15, 23, 42, 0.6)'
                        : 'rgba(248, 250, 252, 0.6)',
                    backdropFilter: 'blur(12px)',
                    overflowX: 'hidden',
                    transition: theme.transitions.create('width', {
                        easing: theme.transitions.easing.sharp,
                        duration: 200,
                    }),
                    display: 'flex',
                    flexDirection: 'column',
                },
            }}
        >
            <Box sx={{ flexGrow: 1, overflowY: 'auto', overflowX: 'hidden', py: 1.5 }}>
                {navGroups.map((group) => (
                    <Box key={group.title} sx={{ mb: 1 }}>
                        {!collapsed && (
                            <Typography
                                sx={{
                                    px: 2.5,
                                    pt: 1.5,
                                    pb: 0.75,
                                    fontSize: 11,
                                    fontWeight: 700,
                                    letterSpacing: '0.08em',
                                    textTransform: 'uppercase',
                                    color: 'text.secondary',
                                    opacity: 0.7,
                                }}
                            >
                                {group.title}
                            </Typography>
                        )}
                        <List sx={{ px: 1 }}>
                            {group.items.map((item) => {
                                const active = isActive(item.path);
                                const button = (
                                    <ListItemButton
                                        key={item.path}
                                        onClick={() => navigate(item.path)}
                                        selected={active}
                                        aria-current={active ? 'page' : undefined}
                                        sx={{
                                            position: 'relative',
                                            borderRadius: '10px',
                                            mb: 0.5,
                                            py: 1,
                                            px: collapsed ? 1.25 : 1.5,
                                            justifyContent: collapsed ? 'center' : 'flex-start',
                                            color: active ? 'primary.main' : 'text.secondary',
                                            transition: 'all 0.15s ease',
                                            '&::before': {
                                                content: '""',
                                                position: 'absolute',
                                                left: -8,
                                                top: '20%',
                                                bottom: '20%',
                                                width: 3,
                                                borderRadius: '0 4px 4px 0',
                                                backgroundColor: 'primary.main',
                                                opacity: active ? 1 : 0,
                                                boxShadow: active ? '0 0 8px rgba(99, 102, 241, 0.6)' : 'none',
                                                transition: 'opacity 0.15s ease',
                                            },
                                            '&.Mui-selected': {
                                                backgroundColor: theme.palette.mode === 'dark'
                                                    ? 'rgba(99, 102, 241, 0.14)'
                                                    : 'rgba(79, 70, 229, 0.08)',
                                                '&:hover': {
                                                    backgroundColor: theme.palette.mode === 'dark'
                                                        ? 'rgba(99, 102, 241, 0.2)'
                                                        : 'rgba(79, 70, 229, 0.12)',
                                                },
                                            },
                                            '&:hover': {
                                                backgroundColor: theme.palette.mode === 'dark'
                                                    ? 'rgba(255, 255, 255, 0.04)'
                                                    : 'rgba(0, 0, 0, 0.03)',
                                            },
                                        }}
                                    >
                                        <ListItemIcon
                                            sx={{
                                                minWidth: 0,
                                                mr: collapsed ? 0 : 1.75,
                                                justifyContent: 'center',
                                                color: 'inherit',
                                                filter: active ? 'drop-shadow(0 0 6px rgba(99, 102, 241, 0.5))' : 'none',
                                            }}
                                        >
                                            {item.icon}
                                        </ListItemIcon>
                                        {!collapsed && (
                                            <ListItemText
                                                primary={item.label}
                                                slotProps={{
                                                    primary: {
                                                        sx: {
                                                            fontSize: '0.8125rem',
                                                            fontWeight: active ? 700 : 500,
                                                            whiteSpace: 'nowrap',
                                                        },
                                                    },
                                                }}
                                            />
                                        )}
                                    </ListItemButton>
                                );

                                return collapsed ? (
                                    <Tooltip key={item.path} title={item.label} placement='right' arrow>
                                        {button}
                                    </Tooltip>
                                ) : button;
                            })}
                        </List>
                    </Box>
                ))}
            </Box>

            <Box sx={{ p: 1, borderTop: `1px solid ${theme.palette.divider}` }}>
                <Tooltip title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} placement='right'>
                    <IconButton
                        onClick={toggleCollapsed}
                        size='small'
                        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                        sx={{ width: '100%', borderRadius: '10px', py: 1 }}
                    >
                        {collapsed ? <ChevronRightIcon fontSize='small' /> : <ChevronLeftIcon fontSize='small' />}
                    </IconButton>
                </Tooltip>
            </Box>
        </Drawer>
    );
}

import type { ReactNode } from 'react';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import EggAltIcon from '@mui/icons-material/EggAlt';
import AssessmentIcon from '@mui/icons-material/Assessment';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PaymentsIcon from '@mui/icons-material/Payments';
import MoneyOffIcon from '@mui/icons-material/MoneyOff';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import SummarizeIcon from '@mui/icons-material/Summarize';
import StoreIcon from '@mui/icons-material/Store';
import AgricultureIcon from '@mui/icons-material/Agriculture';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import AltRouteIcon from '@mui/icons-material/AltRoute';
import PeopleIcon from '@mui/icons-material/People';
import CategoryIcon from '@mui/icons-material/Category';
import PriceCheckIcon from '@mui/icons-material/PriceCheck';
import SellIcon from '@mui/icons-material/Sell';
import MapIcon from '@mui/icons-material/Map';

export type NavItem = {
    label: string;
    path: string;
    icon: ReactNode;
};

export type NavGroup = {
    title: string;
    items: NavItem[];
};

/**
 * Ordered by frequency. The first five are core operations — displayed in top navbar
 * (desktop) and mobile bottom nav. Keep this subset stable.
 */
export const operationsNav: NavItem[] = [
    { label: 'Rates', path: '/rates', icon: <PriceCheckIcon /> },
    { label: 'Shop Orders', path: '/shoporders', icon: <ReceiptLongIcon /> },
    { label: 'Poultry Orders', path: '/poultryorders', icon: <EggAltIcon /> },
    { label: 'Delivery', path: '/delivery', icon: <LocalShippingIcon /> },
    { label: 'Collections', path: '/collections', icon: <PaymentsIcon /> },
    { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
    { label: 'Poultry Stats', path: '/poultry-stats', icon: <AssessmentIcon /> },
    { label: 'Expenses', path: '/delivery-expenses', icon: <MoneyOffIcon /> },
    { label: 'Fuel & Maintenance', path: '/fuel-maintenance', icon: <LocalGasStationIcon /> },
    { label: 'Reports', path: '/reports', icon: <SummarizeIcon /> },
];

/** Reference data — edited occasionally, not part of the daily workflow. */
export const masterDataNav: NavItem[] = [
    { label: 'Shops', path: '/shops', icon: <StoreIcon /> },
    { label: 'Poultry Farms', path: '/poultry', icon: <AgricultureIcon /> },
    { label: 'Vehicles', path: '/vehicles', icon: <DirectionsCarIcon /> },
    { label: 'Delivery Routes', path: '/delivery-routes', icon: <AltRouteIcon /> },
    { label: 'Users', path: '/users', icon: <PeopleIcon /> },
    { label: 'Hen Types', path: '/hen-types', icon: <CategoryIcon /> },
    { label: 'Rate Names', path: '/rate-names', icon: <SellIcon /> },
    { label: 'Zones', path: '/zones', icon: <MapIcon /> },
];

export const navGroups: NavGroup[] = [
    { title: 'Operations', items: operationsNav },
    { title: 'Master Data', items: masterDataNav },
];

/** The five highest-frequency destinations — what fits on a phone's bottom bar. */
export const mobilePrimaryNav: NavItem[] = operationsNav.slice(0, 5);

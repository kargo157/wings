import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { Box, CircularProgress } from '@mui/material';
import AppBar from './components/AppBar';
import Sidebar from './components/Sidebar';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';
import { Toaster } from 'react-hot-toast';
import { ColorModeProvider } from './context/ColorModeContext';
import { AuthProvider } from './context/AuthContext';
import { SidebarProvider, SIDEBAR_WIDTH_COLLAPSED, SIDEBAR_WIDTH_EXPANDED, useSidebar } from './context/SidebarContext';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Users = lazy(() => import('./pages/Users'));
const Shops = lazy(() => import('./pages/Shops'));
const Poultry = lazy(() => import('./pages/Poultry'));
const Vehicles = lazy(() => import('./pages/Vehicles'));
const ShopOrders = lazy(() => import('./pages/ShopOrders'));
const Delivery = lazy(() => import('./pages/Delivery'));
const DeliveryRoutes = lazy(() => import('./pages/DeliveryRoutes'));
const PoultryOrders = lazy(() => import('./pages/PoultryOrders'));
const Collections = lazy(() => import('./pages/Collections'));
const DeliveryExpenses = lazy(() => import('./pages/DeliveryExpenses'));
const FuelMaintenance = lazy(() => import('./pages/FuelMaintenance'));
const PoultryStats = lazy(() => import('./pages/PoultryStats'));
const HenTypes = lazy(() => import('./pages/HenTypes'));
const RateNames = lazy(() => import('./pages/RateNames'));
const Zones = lazy(() => import('./pages/Zones'));
const Rates = lazy(() => import('./pages/Rates'));
const Reports = lazy(() => import('./pages/Reports'));
const NotFound = lazy(() => import('./pages/NotFound'));

const LoadingFallback = () => (
    <Box
        sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '50vh',
        }}
    >
        <CircularProgress />
    </Box>
);

function AppShell() {
    const { collapsed } = useSidebar();

    return (
        <div className='App'>
            <AppBar />
            <Sidebar />
            <ErrorBoundary>
                <Suspense fallback={<LoadingFallback />}>
                    <Box
                        component='main'
                        sx={{
                            px: { xs: 0, sm: 0, md: 0 },
                            pb: { xs: 11, md: 4 },
                            pt: 0,
                            ml: { xs: 0, md: `${collapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_EXPANDED}px` },
                            transition: 'margin-left 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        }}
                    >
                        <Routes>
                            <Route path='/' element={<Navigate to='/dashboard' replace />} />
                            <Route path='/dashboard' element={<Dashboard />} />
                            <Route path='/users' element={<Users />} />
                            <Route path='/shops' element={<Shops />} />
                            <Route path='/poultry' element={<Poultry />} />
                            <Route path='/vehicles' element={<Vehicles />} />
                            <Route path='/shoporders' element={<ShopOrders />} />
                            <Route path='/delivery' element={<Delivery />} />
                            <Route path='/delivery-routes' element={<DeliveryRoutes />} />
                            <Route path='/poultryorders' element={<PoultryOrders />} />
                            <Route path='/collections' element={<Collections />} />
                            <Route path='/delivery-expenses' element={<DeliveryExpenses />} />
                            <Route path='/fuel-maintenance' element={<FuelMaintenance />} />
                            <Route path='/poultry-stats' element={<PoultryStats />} />
                            <Route path='/hen-types' element={<HenTypes />} />
                            <Route path='/rate-names' element={<RateNames />} />
                            <Route path='/zones' element={<Zones />} />
                            <Route path='/rates' element={<Rates />} />
                            <Route path='/reports' element={<Reports />} />
                            <Route path='*' element={<NotFound />} />
                        </Routes>
                    </Box>
                </Suspense>
            </ErrorBoundary>
            <Toaster position='top-right' />
        </div>
    );
}

function App() {
    return (
        <AuthProvider>
            <ColorModeProvider>
                <SidebarProvider>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <AppShell />
                    </LocalizationProvider>
                </SidebarProvider>
            </ColorModeProvider>
        </AuthProvider>
    );
}

export default App;

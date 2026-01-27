import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { CircularProgress, Box } from '@mui/material';
import AppBar from './components/AppBar';
import './App.css';
import { ColorModeProvider } from './context/ColorModeContext';

// Lazy load all page components
const Users = lazy(() => import('./pages/Users'));
const Shops = lazy(() => import('./pages/Shops'));
const Poultry = lazy(() => import('./pages/Poultry'));
const Vehicles = lazy(() => import('./pages/Vehicles'));
const ShopOrders = lazy(() => import('./pages/ShopOrders'));
const Delivery = lazy(() => import('./pages/Delivery'));
const PoultryOrders = lazy(() => import('./pages/PoultryOrders'));
const DeliveryLineItems = lazy(() => import('./pages/DeliveryLineItems'));
const HenTypes = lazy(() => import('./pages/HenTypes'));
const Reports = lazy(() => import('./pages/Reports'));

// Loading fallback component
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

function App() {
	return (
		<ColorModeProvider>
			<LocalizationProvider dateAdapter={AdapterDateFns}>
				<div className='App'>
					<AppBar />
					<Suspense fallback={<LoadingFallback />}>
						<Routes>
							<Route path='/users' element={<Users />} />
							<Route path='/shops' element={<Shops />} />
							<Route path='/poultry' element={<Poultry />} />
							<Route path='/vehicles' element={<Vehicles />} />
							<Route path='/shoporders' element={<ShopOrders />} />
							<Route path='/delivery' element={<Delivery />} />
							<Route path='/poultryorders' element={<PoultryOrders />} />
							<Route path='/delivery-line-items' element={<DeliveryLineItems />} />
							<Route path='/hen-types' element={<HenTypes />} />
							<Route path='/reports' element={<Reports />} />
						</Routes>
					</Suspense>
				</div>
			</LocalizationProvider>
		</ColorModeProvider>
	);
}

export default App;

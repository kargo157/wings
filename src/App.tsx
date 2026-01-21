import { Routes, Route } from 'react-router-dom';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import Users from './pages/Users';
import Shops from './pages/Shops';
import Poultry from './pages/Poultry';
import Vehicles from './pages/Vehicles';
import ShopOrders from './pages/ShopOrders';
import Delivery from './pages/Delivery';
import PoultryOrders from './pages/PoultryOrders';
import AppBar from './components/AppBar';
import './App.css';

function App() {
	return (
		<LocalizationProvider dateAdapter={AdapterDateFns}>
			<div className='App'>
				<AppBar />
				<Routes>
					<Route path='/users' element={<Users />} />
					<Route path='/shops' element={<Shops />} />
					<Route path='/poultry' element={<Poultry />} />
					<Route path='/vehicles' element={<Vehicles />} />
					<Route path='/shoporders' element={<ShopOrders />} />
					<Route path='/delivery' element={<Delivery />} />
					<Route path='/poultryorders' element={<PoultryOrders />} />
				</Routes>
			</div>
		</LocalizationProvider>
	);
}

export default App;

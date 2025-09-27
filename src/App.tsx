import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Users from './pages/Users';
import Shops from './pages/Shops';
import Poultry from './pages/Poultry';
import AppBar from './components/AppBar';
import './App.css';

function App() {
	return (
		<div className='App'>
			<AppBar />
			<Routes>
				<Route path='/users' element={<Users />} />
				<Route path='/shops' element={<Shops />} />
				<Route path='/poultry' element={<Poultry />} />
			</Routes>
		</div>
	);
}

export default App;

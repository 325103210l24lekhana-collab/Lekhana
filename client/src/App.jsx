import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Register from './pages/Register';
import Login from './pages/Login';
import Profile from './pages/Profile';
import LandlordDashboard from './pages/LandlordDashboard';
import MyListings from './pages/MyListings';
import AddProperty from './pages/AddProperty';
import EditProperty from './pages/EditProperty';
import ManageBookings from './pages/ManageBookings';
import BrowseProperties from './pages/BrowseProperties';
import PropertyDetails from './pages/PropertyDetails';
import Favorites from './pages/Favorites';
import MyBookings from './pages/MyBookings';
import './index.css';

const RootRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'landlord' ? '/landlord/dashboard' : '/renter/browse'} replace />;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<RootRedirect />} />
    <Route path="/register" element={<Register />} />
    <Route path="/login" element={<Login />} />
    <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
    <Route path="/landlord/dashboard" element={<ProtectedRoute requiredRole="landlord"><LandlordDashboard /></ProtectedRoute>} />
    <Route path="/landlord/listings" element={<ProtectedRoute requiredRole="landlord"><MyListings /></ProtectedRoute>} />
    <Route path="/landlord/listings/new" element={<ProtectedRoute requiredRole="landlord"><AddProperty /></ProtectedRoute>} />
    <Route path="/landlord/listings/:id/edit" element={<ProtectedRoute requiredRole="landlord"><EditProperty /></ProtectedRoute>} />
    <Route path="/landlord/bookings" element={<ProtectedRoute requiredRole="landlord"><ManageBookings /></ProtectedRoute>} />
    <Route path="/renter/browse" element={<ProtectedRoute requiredRole="renter"><BrowseProperties /></ProtectedRoute>} />
    <Route path="/renter/properties/:id" element={<ProtectedRoute requiredRole="renter"><PropertyDetails /></ProtectedRoute>} />
    <Route path="/renter/favorites" element={<ProtectedRoute requiredRole="renter"><Favorites /></ProtectedRoute>} />
    <Route path="/renter/bookings" element={<ProtectedRoute requiredRole="renter"><MyBookings /></ProtectedRoute>} />
  </Routes>
);

function App() {
  return <BrowserRouter><AuthProvider><Navbar /><AppRoutes /></AuthProvider></BrowserRouter>;
}

export default App;

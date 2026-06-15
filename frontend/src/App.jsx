import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import PropertyList from './pages/PropertyList';
import PropertyDetails from './pages/PropertyDetails';
import AddProperty from './pages/AddProperty';
import EditProperty from './pages/EditProperty';
import BookingPage from './pages/BookingPage';
import PaymentPage from './pages/PaymentPage';
import Favorites from './pages/Favorites';
import AgentDashboard from './pages/AgentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Marketplace from './pages/Marketplace';
import MyBookings from './pages/MyBookings';

// NEW Pages
import StudentDashboard from './pages/StudentDashboard';
import RoommateMatching from './pages/RoommateMatching';
import RoomTransfers from './pages/RoomTransfers';
import StudentBuddy from './pages/StudentBuddy';
import SharedExpenses from './pages/SharedExpenses';
import Complaints from './pages/Complaints';
import Notifications from './pages/Notifications';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen bg-slate-50">
          <Navbar />
          <div className="flex-1 w-full">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/properties" element={<PropertyList />} />
              <Route path="/properties/:id" element={<PropertyDetails />} />
              <Route path="/marketplace" element={<Marketplace />} />

              {/* Student/Customer Routes */}
              <Route element={<ProtectedRoute allowedRoles={['student', 'agent', 'admin']} />}>
                <Route path="/student/dashboard" element={<StudentDashboard />} />
                <Route path="/book/:id" element={<BookingPage />} />
                <Route path="/payment/:bookingId" element={<PaymentPage />} />
                <Route path="/favorites" element={<Favorites />} />
                <Route path="/my-bookings" element={<MyBookings />} />
                <Route path="/roommates" element={<RoommateMatching />} />
                <Route path="/transfers" element={<RoomTransfers />} />
                <Route path="/buddy" element={<StudentBuddy />} />
                <Route path="/expenses" element={<SharedExpenses />} />
                <Route path="/complaints" element={<Complaints />} />
                <Route path="/notifications" element={<Notifications />} />
              </Route>

              {/* Agent Routes */}
              <Route element={<ProtectedRoute allowedRoles={['agent', 'admin']} />}>
                <Route path="/agent/dashboard" element={<AgentDashboard />} />
                <Route path="/agent/add-property" element={<AddProperty />} />
                <Route path="/agent/edit-property/:id" element={<EditProperty />} />
              </Route>

              {/* Admin Routes */}
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
              </Route>
            </Routes>
          </div>
        </div>
        <ToastContainer position="top-right" autoClose={3000} />
      </Router>
    </AuthProvider>
  );
}

export default App;

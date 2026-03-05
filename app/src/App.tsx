// ==========================================
// APP PRINCIPAL - SISTEMA DE BARBERÍA
// ==========================================
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Layout from '@/components/Layout';

// Pages
import Login from '@/pages/Login';
import Register from '@/pages/Register';

// Client Pages
import ClientDashboard from '@/pages/client/ClientDashboard';
import BookAppointment from '@/pages/client/BookAppointment';
import MyAppointments from '@/pages/client/MyAppointments';
import Services from '@/pages/client/Services';

// Barber Pages
import BarberDashboard from '@/pages/barber/BarberDashboard';
import BarberStats from '@/pages/barber/BarberStats';
import BarberHistory from '@/pages/barber/BarberHistory';
import BarberSchedule from '@/pages/barber/BarberSchedule';

// Admin Pages
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminBarbers from '@/pages/admin/AdminBarbers';
import AdminClients from '@/pages/admin/AdminClients';
import AdminStats from '@/pages/admin/AdminStats';

// Role-based redirect component
const RoleBasedRedirect: React.FC = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case 'admin':
      return <Navigate to="/admin" replace />;
    case 'barbero':
      return <Navigate to="/barber" replace />;
    case 'cliente':
      return <Navigate to="/client" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" richColors />
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Dashboard Redirect */}
          <Route path="/dashboard" element={<RoleBasedRedirect />} />

          {/* Client Routes */}
          <Route
            path="/client"
            element={
              <ProtectedRoute allowedRoles={['cliente']}>
                <Layout>
                  <ClientDashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/book"
            element={
              <ProtectedRoute allowedRoles={['cliente']}>
                <Layout>
                  <BookAppointment />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/appointments"
            element={
              <ProtectedRoute allowedRoles={['cliente']}>
                <Layout>
                  <MyAppointments />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/services"
            element={
              <ProtectedRoute allowedRoles={['cliente']}>
                <Layout>
                  <Services />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Barber Routes */}
          <Route
            path="/barber"
            element={
              <ProtectedRoute allowedRoles={['barbero', 'admin']}>
                <Layout>
                  <BarberDashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/barber/stats"
            element={
              <ProtectedRoute allowedRoles={['barbero', 'admin']}>
                <Layout>
                  <BarberStats />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/barber/history"
            element={
              <ProtectedRoute allowedRoles={['barbero', 'admin']}>
                <Layout>
                  <BarberHistory />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/barber/schedule"
            element={
              <ProtectedRoute allowedRoles={['barbero', 'admin']}>
                <Layout>
                  <BarberSchedule />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <AdminDashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/barbers"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <AdminBarbers />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/clients"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <AdminClients />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/stats"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <AdminStats />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Default Redirect */}
          <Route path="/" element={<RoleBasedRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

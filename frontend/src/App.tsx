import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './components/shared/ProtectedRoute';
import { RoleRoute } from './components/shared/RoleRoute';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { SuperAdminLayout } from './components/super-admin/SuperAdminLayout';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Pipeline from './pages/Pipeline';
import Tickets from './pages/Tickets';
import Employees from './pages/Employees';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import Billing from './pages/Billing';
import Workflows from './pages/Workflows';
import ApiMarketplace from './pages/ApiMarketplace';
import NotFound from './pages/NotFound';

// Super Admin Pages
import SuperAdminOverview from './pages/super-admin/Overview';
import SuperAdminOrganizations from './pages/super-admin/Organizations';
import SuperAdminUsers from './pages/super-admin/Users';
import SuperAdminSubscriptions from './pages/super-admin/Subscriptions';
import PlatformActivity from './pages/super-admin/PlatformActivity';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'var(--surface)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                fontSize: '14px',
              },
            }}
          />
          <Routes>
            <Route path="/login" element={<Login />} />

            {/* Super Admin Portal */}
            <Route element={<ProtectedRoute allowedRoles={['super_admin']} redirectTo="/login" />}>
              <Route element={<SuperAdminLayout />}>
                <Route path="/super-admin" element={<SuperAdminOverview />} />
                <Route path="/super-admin/organizations" element={<SuperAdminOrganizations />} />
                <Route path="/super-admin/users" element={<SuperAdminUsers />} />
                <Route path="/super-admin/subscriptions" element={<SuperAdminSubscriptions />} />
                <Route path="/super-admin/activity" element={<PlatformActivity />} />
              </Route>
            </Route>

            {/* Regular CRM Portal */}
            <Route element={<ProtectedRoute allowedRoles={['admin', 'owner', 'sales', 'support']} redirectTo="/login" />}>
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/customers" element={<Customers />} />
                <Route path="/profile" element={<Profile />} />
                <Route element={<RoleRoute allow={['admin', 'sales', 'owner']} />}>
                  <Route path="/pipeline" element={<Pipeline />} />
                </Route>
                <Route element={<RoleRoute allow={['admin', 'support', 'owner']} />}>
                  <Route path="/tickets" element={<Tickets />} />
                </Route>
                <Route element={<RoleRoute allow={['admin', 'owner']} />}>
                  <Route path="/employees" element={<Employees />} />
                  <Route path="/reports" element={<Reports />} />
                  <Route path="/billing" element={<Billing />} />
                  <Route path="/workflows" element={<Workflows />} />
                  <Route path="/api-marketplace" element={<ApiMarketplace />} />
                </Route>
              </Route>
            </Route>

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from '../ui/Spinner';
import { Role } from '../../types';

interface Props {
  allowedRoles?: Role[];
  redirectTo?: string;
}

export function ProtectedRoute({ allowedRoles, redirectTo = '/login' }: Props) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <PageLoader />;
  if (!user) return <Navigate to={redirectTo} replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Super admin trying to access regular CRM → redirect to their portal
    if (user.role === 'super_admin') return <Navigate to="/super-admin" replace />;
    // Regular user trying to access super admin → redirect to dashboard
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

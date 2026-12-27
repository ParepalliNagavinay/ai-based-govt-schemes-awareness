import {Navigate, Outlet} from 'react-router-dom';
import {useAuth} from '../context/AuthContext.jsx';
import AuthLoading from './AuthLoading.jsx';
import AccessDenied from './AccessDenied.jsx';

export default function AdminProtectedRoute({children}) {
  const {loading, isAuthenticated, isAdmin, adminAccess} = useAuth();
  if (loading) return <AuthLoading />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return adminAccess ? <Navigate to="/admin-status" replace /> : <AccessDenied />;
  return children ?? <Outlet />;
}

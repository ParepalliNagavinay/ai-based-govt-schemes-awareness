import {Navigate, Outlet} from 'react-router-dom';
import {useAuth} from '../context/AuthContext.jsx';
import AuthLoading from './AuthLoading.jsx';

export default function ProtectedRoute({children}) {
  const {loading, isAuthenticated} = useAuth();
  if (loading) return <AuthLoading />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children ?? <Outlet />;
}

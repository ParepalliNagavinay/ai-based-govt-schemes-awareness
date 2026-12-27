import {Navigate, Outlet} from 'react-router-dom';
import {useAuth} from '../context/AuthContext.jsx';
import AuthLoading from './AuthLoading.jsx';

export default function PublicOnlyRoute({children}) {
  const {loading, isAuthenticated, loginDestination} = useAuth();
  if (loading) return <AuthLoading />;
  if (isAuthenticated) return <Navigate to={loginDestination || '/home'} replace />;
  return children ?? <Outlet />;
}

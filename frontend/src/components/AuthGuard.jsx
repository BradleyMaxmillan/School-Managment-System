import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppContext } from '../state/AppContext';

function AuthGuard() {
  const location = useLocation();
  const { tenant, user } = useAppContext();

  if (!tenant) {
    return <Navigate to="/tenant" replace />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}

export default AuthGuard;

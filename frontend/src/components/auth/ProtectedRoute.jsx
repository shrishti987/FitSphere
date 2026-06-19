import { Navigate, Outlet, useLocation } from 'react-router-dom';
import PropTypes from 'prop-types';
import useAuth from '../../hooks/useAuth';
import Spinner from '../ui/Spinner';

/**
 * ProtectedRoute
 *
 * Gates access to nested routes behind authentication, and optionally a
 * specific role. While the initial session-restore check (GET /auth/me)
 * is in flight, renders a full-screen loader rather than prematurely
 * redirecting — without this, a logged-in user refreshing the page would
 * flash to the login screen before their session is confirmed.
 *
 * Usage (in AppRoutes.jsx):
 *   <Route element={<ProtectedRoute />}>
 *     <Route path="/dashboard" element={<DashboardPage />} />
 *   </Route>
 *
 *   <Route element={<ProtectedRoute allowedRoles={['trainer']} />}>
 *     <Route path="/trainer-portal" element={<TrainerPortalPage />} />
 *   </Route>
 */
function ProtectedRoute({ allowedRoles, redirectTo }) {
  const { isAuthenticated, isInitializing, hasRole } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[var(--color-bg)]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  if (allowedRoles && !hasRole(allowedRoles)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

ProtectedRoute.propTypes = {
  allowedRoles: PropTypes.arrayOf(PropTypes.string),
  redirectTo: PropTypes.string,
};

ProtectedRoute.defaultProps = {
  allowedRoles: null,
  redirectTo: '/login',
};

export default ProtectedRoute;
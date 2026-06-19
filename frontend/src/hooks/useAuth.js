import { useMemo } from 'react';
import { useAuthContext } from '../context/AuthContext';

/**
 * useAuth
 *
 * Conventional hook entry point for authentication state and actions.
 * Wraps useAuthContext so the rest of the app can import auth the same
 * way it imports every other domain hook (useWorkouts, useGoals, etc.),
 * and adds small derived convenience values on top of the raw context.
 */
export function useAuth() {
  const {
    user,
    isAuthenticated,
    isLoading,
    isInitializing,
    error,
    login,
    register,
    logout,
    refetchUser,
    updateUser,
    clearError,
  } = useAuthContext();

  const role = user?.role ?? null;

  const isTrainer = useMemo(() => role === 'trainer', [role]);
  const isAdmin = useMemo(() => role === 'admin', [role]);
  const isMember = useMemo(() => role === 'member', [role]);

  const hasRole = (allowedRoles) => {
    if (!role) return false;
    if (Array.isArray(allowedRoles)) {
      return allowedRoles.includes(role);
    }
    return allowedRoles === role;
  };

  return {
    user,
    role,
    isAuthenticated,
    isLoading,
    isInitializing,
    error,
    isTrainer,
    isAdmin,
    isMember,
    hasRole,
    login,
    register,
    logout,
    refetchUser,
    updateUser,
    clearError,
  };
}

export default useAuth;
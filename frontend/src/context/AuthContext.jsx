import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import authService from '../services/auth.service';

/**
 * AuthContext
 *
 * Tracks the authenticated user on the client. The actual access/refresh
 * tokens never touch the client — they live in httpOnly cookies set by the
 * backend, so this context's only job is to know *who* is logged in and
 * expose actions that mutate that session server-side.
 */
const AuthContext = createContext(undefined);

const initialAuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitializing: true,
  error: null,
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState(null);

  const applySession = useCallback((nextUser) => {
    setUser(nextUser);
    setIsAuthenticated(Boolean(nextUser));
  }, []);

  const clearSession = useCallback(() => {
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  /**
   * Restores the session on initial app load by asking the backend who the
   * current httpOnly cookie belongs to. A failure here is expected and
   * normal for guests, so it is treated as "not logged in" rather than
   * surfaced as an error.
   */
  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        const { user: restoredUser } = await authService.getCurrentUser();
        if (isMounted) {
          applySession(restoredUser);
        }
      } catch (restoreError) {
        if (isMounted) {
          clearSession();
        }
      } finally {
        if (isMounted) {
          setIsInitializing(false);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, [applySession, clearSession]);

  const login = useCallback(
    async (credentials) => {
      setIsLoading(true);
      setError(null);
      try {
        const { user: loggedInUser } = await authService.login(credentials);
        applySession(loggedInUser);
        return loggedInUser;
      } catch (loginError) {
        const message = loginError?.message || 'Unable to log in. Please try again.';
        setError(message);
        throw loginError;
      } finally {
        setIsLoading(false);
      }
    },
    [applySession]
  );

  const register = useCallback(
    async (payload) => {
      setIsLoading(true);
      setError(null);
      try {
        const { user: registeredUser } = await authService.register(payload);
        applySession(registeredUser);
        return registeredUser;
      } catch (registerError) {
        const message = registerError?.message || 'Unable to create your account. Please try again.';
        setError(message);
        throw registerError;
      } finally {
        setIsLoading(false);
      }
    },
    [applySession]
  );

  const logout = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await authService.logout();
    } catch (logoutError) {
      // Even if the server call fails (e.g. network issue), the client
      // should still drop the local session so the UI reflects logged-out.
    } finally {
      clearSession();
      setIsLoading(false);
    }
  }, [clearSession]);

  const refetchUser = useCallback(async () => {
    try {
      const { user: refreshedUser } = await authService.getCurrentUser();
      applySession(refreshedUser);
      return refreshedUser;
    } catch (refetchError) {
      clearSession();
      throw refetchError;
    }
  }, [applySession, clearSession]);

  const updateUser = useCallback((updates) => {
    setUser((previousUser) => {
      if (!previousUser) return previousUser;
      const nextUser =
        typeof updates === 'function' ? updates(previousUser) : { ...previousUser, ...updates };
      return nextUser;
    });
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = useMemo(
    () => ({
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
    }),
    [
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
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * useAuthContext
 *
 * Access the AuthContext value. Throws if used outside an AuthProvider so
 * misuse fails loudly during development rather than silently returning
 * undefined fields.
 */
export function useAuthContext() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }

  return context;
}

export { initialAuthState };
export default AuthContext;
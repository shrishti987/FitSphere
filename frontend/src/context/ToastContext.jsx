import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

/**
 * ToastContext
 *
 * Owns the queue of active toast notifications. Components push toasts via
 * `useToastContext().showToast(...)` (or the shorthand helpers below) and
 * the Toast/ToastPanel UI component renders whatever is currently in
 * `toasts`, calling `removeToast(id)` when a toast is dismissed or expires.
 */
const ToastContext = createContext(undefined);

const DEFAULT_DURATION = 4000;
const MAX_VISIBLE_TOASTS = 4;

let toastIdCounter = 0;

function generateToastId() {
  toastIdCounter += 1;
  return `toast-${Date.now()}-${toastIdCounter}`;
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timeoutsRef = useRef(new Map());

  const removeToast = useCallback((id) => {
    setToasts((currentToasts) => currentToasts.filter((toast) => toast.id !== id));

    const existingTimeout = timeoutsRef.current.get(id);
    if (existingTimeout) {
      clearTimeout(existingTimeout);
      timeoutsRef.current.delete(id);
    }
  }, []);

  const showToast = useCallback(
    ({ type = 'info', title, message, duration = DEFAULT_DURATION, action = null } = {}) => {
      if (!message && !title) {
        return null;
      }

      const id = generateToastId();
      const toast = {
        id,
        type,
        title,
        message,
        action,
        createdAt: Date.now(),
      };

      setToasts((currentToasts) => {
        const nextToasts = [...currentToasts, toast];
        if (nextToasts.length > MAX_VISIBLE_TOASTS) {
          const overflowCount = nextToasts.length - MAX_VISIBLE_TOASTS;
          const removedToasts = nextToasts.slice(0, overflowCount);
          removedToasts.forEach((removedToast) => {
            const removedTimeout = timeoutsRef.current.get(removedToast.id);
            if (removedTimeout) {
              clearTimeout(removedTimeout);
              timeoutsRef.current.delete(removedToast.id);
            }
          });
          return nextToasts.slice(overflowCount);
        }
        return nextToasts;
      });

      if (duration !== Infinity && duration > 0) {
        const timeoutId = setTimeout(() => {
          removeToast(id);
        }, duration);
        timeoutsRef.current.set(id, timeoutId);
      }

      return id;
    },
    [removeToast]
  );

  const success = useCallback(
    (message, options = {}) => showToast({ ...options, type: 'success', message }),
    [showToast]
  );

  const error = useCallback(
    (message, options = {}) => showToast({ ...options, type: 'error', message }),
    [showToast]
  );

  const warning = useCallback(
    (message, options = {}) => showToast({ ...options, type: 'warning', message }),
    [showToast]
  );

  const info = useCallback(
    (message, options = {}) => showToast({ ...options, type: 'info', message }),
    [showToast]
  );

  const clearAllToasts = useCallback(() => {
    timeoutsRef.current.forEach((timeoutId) => clearTimeout(timeoutId));
    timeoutsRef.current.clear();
    setToasts([]);
  }, []);

  const value = useMemo(
    () => ({
      toasts,
      showToast,
      removeToast,
      success,
      error,
      warning,
      info,
      clearAllToasts,
    }),
    [toasts, showToast, removeToast, success, error, warning, info, clearAllToasts]
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

/**
 * useToastContext
 *
 * Access the ToastContext value. Throws if used outside a ToastProvider so
 * misuse fails loudly during development rather than silently no-oping.
 */
export function useToastContext() {
  const context = useContext(ToastContext);

  if (context === undefined) {
    throw new Error('useToastContext must be used within a ToastProvider');
  }

  return context;
}

export default ToastContext;
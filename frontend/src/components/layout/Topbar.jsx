import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Bell, Settings, LogOut, ChevronDown } from 'lucide-react';
import PropTypes from 'prop-types';
import useAuth from '../../hooks/useAuth';
import useNotifications from '../../hooks/useNotifications';
import Avatar from '../ui/Avatar';
import NotificationPanel from '../notifications/NotificationPanel';

function useClickOutside(ref, onOutsideClick) {
  useEffect(() => {
    function handleClick(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        onOutsideClick();
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [ref, onOutsideClick]);
}

function Topbar({ onToggleMobileSidebar }) {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const userMenuRef = useRef(null);
  const notificationsRef = useRef(null);

  useClickOutside(userMenuRef, () => setIsUserMenuOpen(false));
  useClickOutside(notificationsRef, () => setIsNotificationsOpen(false));

  const handleLogout = async () => {
    setIsUserMenuOpen(false);
    try {
      await logout();
      navigate('/login');
    } catch (logoutError) {
      // Session is cleared client-side regardless inside useAuth's logout,
      // so navigation proceeds even if the server call failed.
      navigate('/login');
    }
  };

  return (
    <header className="sticky top-0 z-[var(--z-sticky)] flex h-[var(--topbar-height)] items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-bg)]/80 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onToggleMobileSidebar}
        className="rounded-lg p-2 text-[var(--color-text-secondary)] transition-colors duration-150 hover:bg-[var(--color-surface)] hover:text-[var(--color-text)] lg:hidden"
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      <div className="hidden lg:block" />

      <div className="flex items-center gap-2">
        <div className="relative" ref={notificationsRef}>
          <button
            type="button"
            onClick={() => setIsNotificationsOpen((open) => !open)}
            className="relative rounded-lg p-2 text-[var(--color-text-secondary)] transition-colors duration-150 hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
            aria-label="Notifications"
          >
            <Bell size={19} />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[0.625rem] font-semibold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {isNotificationsOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="absolute right-0 z-[var(--z-dropdown)] mt-2 w-80 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-lg"
              >
                <NotificationPanel onClose={() => setIsNotificationsOpen(false)} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            onClick={() => setIsUserMenuOpen((open) => !open)}
            className="flex items-center gap-2 rounded-lg p-1.5 transition-colors duration-150 hover:bg-[var(--color-surface)]"
          >
            <Avatar src={user?.avatarUrl} name={user?.name} size="sm" />
            <span className="hidden text-sm font-medium text-[var(--color-text)] sm:block">
              {user?.name}
            </span>
            <ChevronDown size={14} className="hidden text-[var(--color-text-muted)] sm:block" />
          </button>

          <AnimatePresence>
            {isUserMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="absolute right-0 z-[var(--z-dropdown)] mt-2 w-52 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-lg"
              >
                <div className="border-b border-[var(--color-border)] px-4 py-3">
                  <p className="truncate text-sm font-semibold text-[var(--color-text)]">
                    {user?.name}
                  </p>
                  <p className="truncate text-xs text-[var(--color-text-muted)]">{user?.email}</p>
                </div>

                <Link
                  to="/settings"
                  onClick={() => setIsUserMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[var(--color-text-secondary)] transition-colors duration-150 hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
                >
                  <Settings size={15} />
                  Settings
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-[var(--color-danger)] transition-colors duration-150 hover:bg-[var(--color-danger-soft)]"
                >
                  <LogOut size={15} />
                  Log out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

Topbar.propTypes = {
  onToggleMobileSidebar: PropTypes.func.isRequired,
};

export default Topbar;
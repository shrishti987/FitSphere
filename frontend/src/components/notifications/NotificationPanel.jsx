import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { CheckCheck, BellOff } from 'lucide-react';
import PropTypes from 'prop-types';
import useNotifications from '../../hooks/useNotifications';
import NotificationItem from './NotificationItem';
import Spinner from '../ui/Spinner';

const MAX_PANEL_ITEMS = 8;

function NotificationPanel({ onClose }) {
  const {
    notifications,
    unreadCount,
    isLoadingList,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  useEffect(() => {
    fetchNotifications();
    // Fetch once when the panel opens/mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visibleNotifications = notifications.slice(0, MAX_PANEL_ITEMS);
  const hasNotifications = visibleNotifications.length > 0;

  return (
    <div className="flex max-h-[28rem] flex-col">
      <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-3">
        <h3 className="text-sm font-semibold text-[var(--color-text)]">Notifications</h3>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllAsRead}
            className="flex items-center gap-1 text-xs font-medium text-[var(--color-primary)] transition-colors duration-150 hover:text-[var(--color-primary-hover)]"
          >
            <CheckCheck size={13} />
            Mark all read
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoadingList && (
          <div className="flex items-center justify-center py-10">
            <Spinner size="sm" />
          </div>
        )}

        {!isLoadingList && !hasNotifications && (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <BellOff size={22} className="text-[var(--color-text-muted)]" />
            <p className="text-sm text-[var(--color-text-secondary)]">No notifications yet</p>
          </div>
        )}

        {!isLoadingList && hasNotifications && (
          <AnimatePresence initial={false}>
            <div className="divide-y divide-[var(--color-border)]">
              {visibleNotifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onRead={markAsRead}
                  onDelete={deleteNotification}
                  onNavigate={onClose}
                />
              ))}
            </div>
          </AnimatePresence>
        )}
      </div>

      {hasNotifications && (
        <Link
          to="/notifications"
          onClick={onClose}
          className="border-t border-[var(--color-border)] px-4 py-3 text-center text-sm font-medium text-[var(--color-text-secondary)] transition-colors duration-150 hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)]"
        >
          View all notifications
        </Link>
      )}
    </div>
  );
}

NotificationPanel.propTypes = {
  onClose: PropTypes.func,
};

NotificationPanel.defaultProps = {
  onClose: undefined,
};

export default NotificationPanel;
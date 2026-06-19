import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, MessageCircle, UserPlus, CheckCircle2, Dumbbell, Bell, X } from 'lucide-react';
import PropTypes from 'prop-types';
import Avatar from '../ui/Avatar';

const TYPE_CONFIG = {
  post_like: {
    icon: Heart,
    color: 'var(--color-danger)',
    getMessage: (n) => `${n.actor?.name || 'Someone'} liked your post`,
    getLink: (n) => `/community?post=${n.targetId}`,
  },
  post_comment: {
    icon: MessageCircle,
    color: 'var(--color-info)',
    getMessage: (n) => `${n.actor?.name || 'Someone'} commented on your post`,
    getLink: (n) => `/community?post=${n.targetId}`,
  },
  comment_like: {
    icon: Heart,
    color: 'var(--color-danger)',
    getMessage: (n) => `${n.actor?.name || 'Someone'} liked your comment`,
    getLink: (n) => `/community?post=${n.targetId}`,
  },
  trainer_request: {
    icon: UserPlus,
    color: 'var(--color-primary)',
    getMessage: (n) => `${n.actor?.name || 'Someone'} requested you as their trainer`,
    getLink: () => '/trainer-portal',
  },
  trainer_request_approved: {
    icon: CheckCircle2,
    color: 'var(--color-success)',
    getMessage: (n) => `${n.actor?.name || 'Your trainer'} approved your request`,
    getLink: () => '/settings',
  },
  workout_reminder: {
    icon: Dumbbell,
    color: 'var(--color-primary)',
    getMessage: (n) => n.message || 'You have a workout scheduled today',
    getLink: () => '/workouts',
  },
  default: {
    icon: Bell,
    color: 'var(--color-text-muted)',
    getMessage: (n) => n.message || 'You have a new notification',
    getLink: () => '/notifications',
  },
};

function formatRelativeTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return 'now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function NotificationItem({ notification, onRead, onDelete, onNavigate }) {
  const config = TYPE_CONFIG[notification.type] || TYPE_CONFIG.default;
  const Icon = config.icon;
  const message = config.getMessage(notification);
  const link = config.getLink(notification);

  const handleClick = () => {
    if (!notification.isRead) {
      onRead(notification.id);
    }
    onNavigate?.();
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className={[
        'group relative flex items-start gap-3 px-4 py-3 transition-colors duration-150',
        notification.isRead ? 'bg-transparent' : 'bg-[var(--color-primary-soft)]',
      ].join(' ')}
    >
      <Link to={link} onClick={handleClick} className="flex flex-1 items-start gap-3 overflow-hidden">
        {notification.actor ? (
          <Avatar src={notification.actor.avatarUrl} name={notification.actor.name} size="sm" />
        ) : (
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: 'var(--color-surface)' }}
          >
            <Icon size={16} style={{ color: config.color }} />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="text-sm leading-snug text-[var(--color-text)]">{message}</p>
          <span className="text-xs text-[var(--color-text-muted)]">
            {formatRelativeTime(notification.createdAt)}
          </span>
        </div>

        {!notification.isRead && (
          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--color-primary)]" />
        )}
      </Link>

      <button
        type="button"
        onClick={() => onDelete(notification.id)}
        className="absolute right-2 top-2 rounded-lg p-1 text-[var(--color-text-muted)] opacity-0 transition-opacity duration-150 hover:bg-[var(--color-card)] hover:text-[var(--color-danger)] group-hover:opacity-100"
        aria-label="Dismiss notification"
      >
        <X size={14} />
      </button>
    </motion.div>
  );
}

NotificationItem.propTypes = {
  notification: PropTypes.shape({
    id: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    message: PropTypes.string,
    actor: PropTypes.shape({
      name: PropTypes.string,
      avatarUrl: PropTypes.string,
    }),
    targetId: PropTypes.string,
    isRead: PropTypes.bool.isRequired,
    createdAt: PropTypes.string.isRequired,
  }).isRequired,
  onRead: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onNavigate: PropTypes.func,
};

NotificationItem.defaultProps = {
  onNavigate: undefined,
};

export default NotificationItem;